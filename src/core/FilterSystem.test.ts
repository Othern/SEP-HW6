import { BookInfo } from "@externals/simple-db";
import { FilterSystem } from "./FilterSystem";

// 測試 FilterSystem 類的功能
describe("FilterSystem", () => {
    let system: FilterSystem;
    beforeEach(() => {
            system = new FilterSystem();
    });

    // 測試 setFilterWord 方法
    describe('setFilterWord', () => {
        const word = "ABC";
        // 測試 setFilterWord 設置任意字串
        test('setFilterWord為任意字', () => {
            system.setFilterWord(word);
            expect(system.getFilterWord()).toBe(word);
        });
    });

    // 測試 setIgnoreCase 方法
    describe('setIgnoreCase', () => {
        // 測試 setIgnoreCase 設置為 true
        test('setIgnoreCase為true', () => {
            system.setIgnoreCase(true);
            expect(system.isIgnoreCase()).toBe(true);
        });
        // 測試 setIgnoreCase 設置為 false
        test('setIgnoreCase為false', () => {
            system.setIgnoreCase(false);
            expect(system.isIgnoreCase()).toBe(false);
        });
    });

    // 測試 process 方法
    describe('process', () => {
        const testBooks: BookInfo[] = [
            { ISBN: '3', title: 'Zebra', author: 'Author A' },
            { ISBN: '1', title: 'Apple', author: 'Author B' },
            { ISBN: '2', title: 'Banana', author: 'Author C' }
        ];

        // 測試 filterWord 未設置時應返回全部項目
        test('filterWord 不設置時應返回全部項目', async () => {
            await system.process(testBooks);
            expect(system.getItems()).toEqual(testBooks);
        });

        // 測試 filterWord 設置為 Apple 應只返回匹配項目
        test('filterWord 為 Apple 應只返回 Apple', async () => {
            system.setFilterWord('Apple');
            await system.process(testBooks);
            expect(system.getItems()).toEqual([{ ISBN: '1', title: 'Apple', author: 'Author B' }]);
        });

        // 測試 filterWord 為 a (大小寫敏感) 應返回包含小寫a的標題
        test('filterWord 為 a (大小寫敏感) 應返回包含小寫a的標題', async () => {
            system.setFilterWord('a');
            system.setIgnoreCase(false);
            await system.process(testBooks);
            expect(system.getItems()).toEqual([
                { ISBN: '3', title: 'Zebra', author: 'Author A' },
                { ISBN: '2', title: 'Banana', author: 'Author C' }
            ]);
        });

        // 測試 filterWord 為 a 並忽略大小寫時的行為
        test('filterWord 為 a 並忽略大小寫時應返回Apple與Banana', async () => {
            system.setFilterWord('a');
            system.setIgnoreCase(true);
            await system.process(testBooks);
            expect(system.getItems()).toEqual([
                { ISBN: '3', title: 'Zebra', author: 'Author A' },
                { ISBN: '1', title: 'Apple', author: 'Author B' },
                { ISBN: '2', title: 'Banana', author: 'Author C' }
            ]);
        });

        // 測試 filterWord 不匹配時應返回空數組
        test('filterWord 不匹配時應返回空數組', async () => {
            system.setFilterWord('Orange');
            await system.process(testBooks);
            expect(system.getItems()).toEqual([]);
        });
    });
});
