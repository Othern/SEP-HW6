import { SortSystem } from './SortSystem';
import { BookInfo } from '@externals/simple-db';

// 測試 SortSystem 類的功能
describe("SortSystem", () => {
    let system: SortSystem;

    beforeEach(() => {
        system = new SortSystem();
    });

    // 測試 setSortType 方法
    describe('setSortType', () => {
        // 測試 setSortType 設置為 ASC 時應該成功
        test('setSortType設置為ASC時應該成功', () => {
            system.setSortType("ASC");
            expect(system.getSortType()).toBe("ASC");
        });

        // 測試 setSortType 設置為 DESC 時應該成功
        test('setSortType設置為DESC時應該成功', () => {
            system.setSortType("DESC");
            expect(system.getSortType()).toBe("DESC");
        });

        // 測試 setSortType 設置無效值時應該拋出錯誤
        test('setSortType設置無效值時應該拋出錯誤', () => {
            expect(() => {
                system.setSortType("ABC");
            }).toThrow("It must be ASC or DESC");
        });
    });

    // 測試 process 方法的排序功能
    describe('process - 排序功能', () => {
        const testBooks: BookInfo[] = [
            { ISBN: '3', title: 'Zebra', author: 'Author A' },
            { ISBN: '1', title: 'Apple', author: 'Author B' },
            { ISBN: '2', title: 'Banana', author: 'Author C' }
        ];

        // 測試 ASC 排序應該按書名升序排列
        test('ASC排序應該按書名升序排列', async () => {
            system.setSortType("ASC");
            await system.process(testBooks);
            
            const result = system.getItems();
            expect(result[0].title).toBe('Apple');
            expect(result[1].title).toBe('Banana');
            expect(result[2].title).toBe('Zebra');
        });

        // 測試 DESC 排序應該按書名降序排列
        test('DESC排序應該按書名降序排列', async () => {
            system.setSortType("DESC");
            await system.process(testBooks);
            
            const result = system.getItems();
            expect(result[0].title).toBe('Zebra');
            expect(result[1].title).toBe('Banana');
            expect(result[2].title).toBe('Apple');
        });

        // 測試默認應該是 ASC 排序
        test('默認應該是ASC排序', async () => {
            await system.process(testBooks);
            
            const result = system.getItems();
            expect(result[0].title).toBe('Apple');
            expect(result[1].title).toBe('Banana');
            expect(result[2].title).toBe('Zebra');
        });

        // 測試空數組應該正確處理
        test('空數組應該正確處理', async () => {
            system.setSortType("ASC");
            await system.process([]);
            
            expect(system.getItems()).toEqual([]);
        });
    });
});