import { BaseSystem } from './BaseSystem';
import { BookInfo } from '@externals/simple-db';

// 創建一個測試用的子類來測試抽象類
class TestBaseSystem extends BaseSystem {
    public process(prevItems: BookInfo[]): void {
        // 簡單實現：將prevItems複製到items
        this.items = [...prevItems];
    }
}

describe('BaseSystem', () => {
    let system: TestBaseSystem;
    const updateMessage = 'Test update message';

    beforeEach(() => {
        system = new TestBaseSystem(updateMessage);
    });

    // 測試構造函數是否正確設置updateMessage
    test('構造函數應該正確設置updateMessage', () => {
        expect(system.getUpdateMessage()).toBe(updateMessage);
    });

    // 測試getItems在初始狀態下返回空數組
    test('getItems應該返回空的items數組（初始狀態）', () => {
        expect(system.getItems()).toEqual([]);
    });

    // 測試process方法正確處理prevItems並更新items
    test('process方法應該正確處理prevItems並更新items', () => {
        const prevItems: BookInfo[] = [
            { ISBN: '1234567890', title: 'Book 1', author: 'Author 1' },
            { ISBN: '0987654321', title: 'Book 2', author: 'Author 2' }
        ];

        system.process(prevItems);

        expect(system.getItems()).toEqual(prevItems);
        expect(system.getItems()).not.toBe(prevItems); // 確保是複製而不是引用
    });

    // 測試process方法處理空數組
    test('process方法處理空數組', () => {
        const prevItems: BookInfo[] = [];

        system.process(prevItems);

        expect(system.getItems()).toEqual([]);
    });

    // 測試多次調用process應該覆蓋之前的items
    test('多次調用process應該覆蓋之前的items', () => {
        const firstItems: BookInfo[] = [
            { ISBN: '1111111111', title: 'Book 1', author: 'Author 1' }
        ];
        const secondItems: BookInfo[] = [
            { ISBN: '2222222222', title: 'Book 2', author: 'Author 2' },
            { ISBN: '3333333333', title: 'Book 3', author: 'Author 3' }
        ];

        system.process(firstItems);
        expect(system.getItems()).toEqual(firstItems);

        system.process(secondItems);
        expect(system.getItems()).toEqual(secondItems);
    });
});
