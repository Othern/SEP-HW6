import { WordPuritySystem } from "./WordPuritySystem";
import { WordPurityService } from "@externals/word-purity";
import { BookInfo } from "@externals/simple-db";

// 測試 WordPuritySystem 類的功能
describe("WordPuritySystem", () => {
    let mockWordPurityService: jest.Mocked<WordPurityService>;
    let system: WordPuritySystem;

    beforeEach(() => {
        mockWordPurityService = {
            words: [],
            addWord: jest.fn((w: string[]) => {
                mockWordPurityService.words.push(...w);
            }),
            purity: jest.fn((input: string) => {
                if (input === "Hello Copperfield") {
                    return "Hello *****";
                }
                return input.toUpperCase();
            }),
        } as unknown as jest.Mocked<WordPurityService>;

        system = new WordPuritySystem(mockWordPurityService);
    });

    // 測試構造函數是否調用 addWord 並添加初始敏感詞
    test("構造函數應該調用 addWord 並添加初始敏感詞", () => {
        expect(mockWordPurityService.addWord).toHaveBeenCalledTimes(1);
        expect(mockWordPurityService.addWord).toHaveBeenCalledWith(["Copperfield", "Wonderland"]);
    });

    // 測試 process 方法在未禁用時對每個標題應用純度處理
    test("process 方法在未禁用時對每個標題應用純度處理", async () => {
        const prevItems: BookInfo[] = [
            { ISBN: "1", title: "Hello Copperfield", author: "A" },
            { ISBN: "2", title: "Foo", author: "B" },
        ];

        await system.process(prevItems);

        expect(mockWordPurityService.purity).toHaveBeenCalledTimes(2);
        expect(mockWordPurityService.purity).toHaveBeenNthCalledWith(1, "Hello Copperfield");
        expect(mockWordPurityService.purity).toHaveBeenNthCalledWith(2, "Foo");

        expect(system.getItems()).toEqual([
            { ISBN: "1", title: "Hello *****", author: "A" },
            { ISBN: "2", title: "FOO", author: "B" },
        ]);
    });

    // 測試 process 方法在禁用時繞過純度處理
    test("process 方法在禁用時繞過純度處理", async () => {
        const prevItems: BookInfo[] = [
            { ISBN: "1", title: "Hello Copperfield", author: "A" },
            { ISBN: "2", title: "Foo", author: "B" },
        ];

        system.setDisablePurity(true);

        await system.process(prevItems);

        expect(mockWordPurityService.purity).not.toHaveBeenCalled();
        expect(system.getItems()).toEqual(prevItems);
    });

    // 測試 isDisablePurity 方法返回當前狀態
    test("isDisablePurity 方法返回當前狀態", () => {
        expect(system.isDisablePurity()).toBeUndefined();
        system.setDisablePurity(true);
        expect(system.isDisablePurity()).toBe(true);
    });
});
