import { BookInfo } from "@externals/simple-db";
import { DisplayRangeSystem } from "./DisplayRangeSystem";

// 測試 DisplayRangeSystem 類的功能
describe("DisplayRangeSystem", () => {
    let system: DisplayRangeSystem;

    beforeEach(() => {
            system = new DisplayRangeSystem();
    });
    
    // 測試 getStartRange 方法
    describe("getStartRange", () => {
        // 測試初始值
        test("測試初始值", () => {
            expect(system.getStartRange()).toEqual(1);
        });
    });

    // 測試 getEndRange 方法
    describe("getEndRange", () => {
        // 測試初始值
        test("測試初始值", () => {
            expect(system.getEndRange()).toEqual(10);
        });
    });

    // 測試 setRange 方法
    describe("setRange", () => {

        // 測試 startRange 和 endRange 都是數字的情況
        test("startRange: Number, endRange: Number", () => {
            system.setRange(1, 12);
            expect(system.getStartRange()).toEqual(1);
            expect(system.getEndRange()).toEqual(12);
        });
        // 測試 startRange 是數字，endRange 是字串的情況
        test("startRange: Number, endRange: String", () => {
            system.setRange(1, "12");
            expect(system.getStartRange()).toEqual(1);
            expect(system.getEndRange()).toEqual(12);
        });
        // 測試 startRange 是字串，endRange 是數字的情況
        test("startRange: String, endRange: Number", () => {
            system.setRange("1", 12);
            expect(system.getStartRange()).toEqual(1);
            expect(system.getEndRange()).toEqual(12);
        });
        // 測試 startRange 和 endRange 都是字串的情況
        test("startRange: String, endRange: String", () => {
            system.setRange("1", "12");
            expect(system.getStartRange()).toEqual(1);
            expect(system.getEndRange()).toEqual(12);
        });
        // 測試 startRange 是字串，endRange 是 NaN 的情況
        test("startRange: String, endRange: NaN", () => {
            const errorMsg = "Invalid String Input";
            expect(() => {
                system.setRange("1", "");
            }).toThrow(errorMsg);
        });
        // 測試 startRange 是數字，endRange 是字串但為浮點數的情況
        test("startRange: Number, endRange: String", () => {
            const errorMsg = "Invalid Float Input";
            expect(() => {
                system.setRange(1.5, "12");
            }).toThrow(errorMsg);
        });
        // 測試 startRange 是負數的情況
        test("startRange: Number, endRange: String", () => {
           const errorMsg = "Cannot be less than 0";
            expect(() => {
                system.setRange(-1, "12");
            }).toThrow(errorMsg);
        });
        // 測試 startRange 大於 endRange 的情況
        test("startRange > endRange", () => {
            const errorMsg = "End Range cannot less than Start Range";
            expect(() => {
                system.setRange(12, 1);
            }).toThrow(errorMsg);
        });
    });

    // 測試 process 方法
    describe("process", () => {
        const sampleBooks: BookInfo[] = [
            { ISBN: '1', title: 'A', author: 'a' },
            { ISBN: '2', title: 'B', author: 'b' },
            { ISBN: '3', title: 'C', author: 'c' },
            { ISBN: '4', title: 'D', author: 'd' },
            { ISBN: '5', title: 'E', author: 'e' },
            { ISBN: '6', title: 'F', author: 'f' },
            { ISBN: '7', title: 'G', author: 'g' },
            { ISBN: '8', title: 'H', author: 'h' },
            { ISBN: '9', title: 'I', author: 'i' },
            { ISBN: '10', title: 'J', author: 'j' },
            { ISBN: '11', title: 'K', author: 'k' },
            { ISBN: '12', title: 'L', author: 'l' }
        ];

        // 測試在預設範圍1-10時，只取得前10筆
        test("在預設範圍1-10時，只取得前10筆", async () => {
            await system.process(sampleBooks);

            expect(system.getItems()).toEqual(sampleBooks.slice(0, 10));
        });

        // 測試設定範圍後process應該取正確切片
        test("設定範圍後process應該取正確切片", async () => {
            system.setRange(3, 7);
            await system.process(sampleBooks);

            expect(system.getItems()).toEqual(sampleBooks.slice(2, 7));
        });

        // 測試setRange可接受字串數字，並用於process
        test("setRange可接受字串數字，並用於process", async () => {
            system.setRange('5', '9');
            await system.process(sampleBooks);

            expect(system.getItems()).toEqual(sampleBooks.slice(4, 9));
        });
        
        // 測試setRange中endRange超過長度，並用於process
        test("當endRange超出長度時process會取到結尾", async () => {
            system.setRange(8, 20);
            await system.process(sampleBooks);

            expect(system.getItems()).toEqual(sampleBooks.slice(7, 20));
        });
    });
});
