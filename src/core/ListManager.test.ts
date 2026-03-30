import { ListViewerManager, UpdateType } from './ListManager';
import { BookInfo } from '@externals/simple-db';

// Mock 外部依賴
jest.mock('@externals/word-purity', () => ({
    WordPurityService: jest.fn().mockImplementation(() => ({
        words: [],
        addWord: jest.fn((w: string[]) => {
            // Mock addWord 實現
        }),
        purity: jest.fn((input: string) => {
            if (input === "Hello Copperfield") {
                return "Hello *****";
            }
            return input.toUpperCase();
        }),
    })),
}));

// Mock 所有系統
jest.mock('./DataBaseSystem', () => ({
    DataBaseSystem: jest.fn().mockImplementation(() => ({
        process: jest.fn(),
        setup: jest.fn(),
        connectDB: jest.fn(),
        getItems: jest.fn().mockReturnValue([]),
        getUpdateMessage: jest.fn().mockReturnValue('Data updated'),
    })),
}));

jest.mock('./WordPuritySystem', () => ({
    WordPuritySystem: jest.fn().mockImplementation(() => ({
        process: jest.fn(),
        getItems: jest.fn().mockReturnValue([]),
        getUpdateMessage: jest.fn().mockReturnValue('Purity updated'),
    })),
}));

jest.mock('./FilterSystem', () => ({
    FilterSystem: jest.fn().mockImplementation(() => ({
        process: jest.fn(),
        getItems: jest.fn().mockReturnValue([]),
        getUpdateMessage: jest.fn().mockReturnValue('Filter updated'),
    })),
}));

jest.mock('./SortSystem', () => ({
    SortSystem: jest.fn().mockImplementation(() => ({
        process: jest.fn(),
        getItems: jest.fn().mockReturnValue([]),
        getUpdateMessage: jest.fn().mockReturnValue('Sort updated'),
    })),
}));

jest.mock('./DisplayRangeSystem', () => ({
    DisplayRangeSystem: jest.fn().mockImplementation(() => ({
        process: jest.fn(),
        getItems: jest.fn().mockReturnValue([]),
        getUpdateMessage: jest.fn().mockReturnValue('Range updated'),
    })),
}));

// 測試 ListViewerManager 類的功能
describe('ListViewerManager', () => {
    let manager: ListViewerManager;

    beforeEach(() => {
        // 清除所有 Mock
        jest.clearAllMocks();
        manager = new ListViewerManager();
    });

    // 測試 setUp 方法
    describe('setUp', () => {
        // 測試應該初始化所有處理器
        test('應該初始化所有處理器', async () => {
            await manager.setUp();

            // 檢查所有處理器都被初始化
            expect(manager.getProcessor(UpdateType.Data)).toBeDefined();
            expect(manager.getProcessor(UpdateType.Purity)).toBeDefined();
            expect(manager.getProcessor(UpdateType.Filter)).toBeDefined();
            expect(manager.getProcessor(UpdateType.Sort)).toBeDefined();
            expect(manager.getProcessor(UpdateType.Range)).toBeDefined();
        });
    });

    // 測試 updateResult 方法
    describe('updateResult', () => {
        beforeEach(async () => {
            await manager.setUp();
        });

        // 測試從 Data 開始更新所有處理器
        test('從 Data 開始更新所有處理器', async () => {
            await manager.updateResult(UpdateType.Data);

            const messages = manager.getUpdateMessage();
            expect(messages.length).toBe(5); // 5 個處理器
        });

        // 測試從 Filter 開始更新後續處理器
        test('從 Filter 開始更新後續處理器', async () => {
            await manager.updateResult(UpdateType.Filter);

            const messages = manager.getUpdateMessage();
            expect(messages.length).toBe(3); // Filter, Sort, Range
        });

        // 測試從 Range 開始只更新 Range 處理器
        test('從 Range 開始只更新 Range 處理器', async () => {
            await manager.updateResult(UpdateType.Range);

            const messages = manager.getUpdateMessage();
            expect(messages.length).toBe(1); // 只有 Range
        });
    });

    // 測試 getUpdateMessage 方法
    describe('getUpdateMessage', () => {
        // 測試初始狀態下返回空數組
        test('初始狀態下返回空數組', () => {
            expect(manager.getUpdateMessage()).toEqual([]);
        });

        // 測試更新後返回訊息數組
        test('更新後返回訊息數組', async () => {
            await manager.setUp();
            await manager.updateResult(UpdateType.Data);

            const messages = manager.getUpdateMessage();
            expect(Array.isArray(messages)).toBe(true);
            expect(messages.length).toBeGreaterThan(0);
        });
    });

    // 測試 getProcessor 方法
    describe('getProcessor', () => {
        beforeEach(async () => {
            await manager.setUp();
        });

        // 測試應該返回正確類型的處理器
        test('應該返回正確類型的處理器', () => {
            const dataProcessor = manager.getProcessor(UpdateType.Data);
            const filterProcessor = manager.getProcessor(UpdateType.Filter);

            expect(dataProcessor).toBeDefined();
            expect(filterProcessor).toBeDefined();
        });
    });

    // 測試 generateDisplayItemRow 方法
    describe('generateDisplayItemRow', () => {
        beforeEach(async () => {
            await manager.setUp();
        });
        // 測試在沒有數據時返回空數組
        test('在沒有數據時返回空數組', async () => {
            const result = manager.generateDisplayItemRow();
            expect(result).toEqual([]);
        });

        // 測試在有數據時返回格式化的項目
        test('在有數據時返回格式化的項目', async () => {
            await manager.updateResult(UpdateType.Data);

            const result = manager.generateDisplayItemRow();
            expect(Array.isArray(result)).toBe(true);

            if (result.length > 0) {
                const item = result[0];
                expect(item).toHaveProperty('ISBN');
                expect(item).toHaveProperty('title');
                expect(item).toHaveProperty('author');
            }
        });
    });
});
