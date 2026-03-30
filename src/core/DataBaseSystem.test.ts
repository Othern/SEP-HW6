import { DataBaseSystem } from "./DataBaseSystem";
import { BookDataBaseService, BookInfo } from "@externals/simple-db";
import { HashGenerator } from "../utils/HashGenerator";

// Mock the external dependencies
jest.mock("@externals/simple-db", () => ({
    BookDataBaseService: jest.fn().mockImplementation(() => ({
        setUp: jest.fn(),
        addBook: jest.fn(),
        deleteBook: jest.fn(),
        getBooks: jest.fn(),
    })),
}));

jest.mock("../utils/HashGenerator", () => ({
    HashGenerator: jest.fn().mockImplementation(() => ({
        g: jest.fn(),
        simpleISBN: jest.fn(),
    })),
}));

// 測試 DataBaseSystem 類的功能
describe("DataBaseSystem", () => {
    let dbMock: jest.Mocked<BookDataBaseService>;
    let hashGenMock: jest.Mocked<HashGenerator>;
    let system: DataBaseSystem;

    beforeEach(() => {
        // Clear all mocks
        jest.clearAllMocks();

        // Create new instances for each test
        const MockedBookDataBaseService = BookDataBaseService as jest.MockedClass<typeof BookDataBaseService>;
        const MockedHashGenerator = HashGenerator as jest.MockedClass<typeof HashGenerator>;

        dbMock = new MockedBookDataBaseService() as jest.Mocked<BookDataBaseService>;
        hashGenMock = new MockedHashGenerator() as jest.Mocked<HashGenerator>;

        system = new DataBaseSystem(dbMock, hashGenMock);
    });

    // 測試 constructor 方法
    describe("constructor", () => {
        // 測試應該正確初始化 db 和 hashGenerator
        test("應該正確初始化 db 和 hashGenerator", () => {
            const MockedBookDataBaseService = BookDataBaseService as jest.MockedClass<typeof BookDataBaseService>;
            const MockedHashGenerator = HashGenerator as jest.MockedClass<typeof HashGenerator>;

            const newDbMock = new MockedBookDataBaseService() as jest.Mocked<BookDataBaseService>;
            const newHashGenMock = new MockedHashGenerator() as jest.Mocked<HashGenerator>;

            const newSystem = new DataBaseSystem(newDbMock, newHashGenMock);
            expect((newSystem as any).db).toBe(newDbMock);
            expect((newSystem as any).hashGenerator).toBe(newHashGenMock);
        });

        // 測試如果沒有提供參數，應該使用默認實例
        test("如果沒有提供參數，應該使用默認實例", () => {
            // Clear mocks before this test
            jest.clearAllMocks();

            const newSystem = new DataBaseSystem();
            expect(BookDataBaseService).toHaveBeenCalledTimes(1);
            expect(HashGenerator).toHaveBeenCalledTimes(1);
            // Check that db and hashGenerator are defined and have expected methods
            expect((newSystem as any).db).toBeDefined();
            expect((newSystem as any).db.setUp).toBeDefined();
            expect((newSystem as any).hashGenerator).toBeDefined();
            expect((newSystem as any).hashGenerator.simpleISBN).toBeDefined();
        });
    });

    // 測試 connectDB 方法
    describe("connectDB", () => {
        // 測試成功連線並載入資料
        test("成功連線並載入資料", async () => {
            const books: BookInfo[] = [{ ISBN: "1", title: "A", author: "a" }];
            dbMock.setUp.mockResolvedValue("OK");
            dbMock.getBooks.mockResolvedValue(books);

            const res = await system.connectDB();

            expect(res).toBe("OK");
            expect(dbMock.setUp).toHaveBeenCalledWith("http://localhost", 4000);
            expect(dbMock.getBooks).toHaveBeenCalledTimes(1);
            expect(system.getItems()).toEqual(books);
        });

        // 測試連線失敗後重試，最終成功
        test("連線失敗後重試，最終成功", async () => {
            const books: BookInfo[] = [{ ISBN: "1", title: "A", author: "a" }];

            dbMock.setUp
                .mockRejectedValueOnce(new Error("DB down"))
                .mockRejectedValueOnce(new Error("DB down"))
                .mockRejectedValueOnce(new Error("DB down"))
                .mockRejectedValueOnce(new Error("DB down"))
                .mockResolvedValue("OK");

            dbMock.getBooks.mockResolvedValue(books);

            const res = await system.connectDB();

            expect(res).toBe("OK");
            expect(dbMock.setUp).toHaveBeenCalledTimes(5);
            expect(system.getItems()).toEqual(books);
        });

        // 測試連線失敗超過重試次數時拋錯
        test("連線失敗超過重試次數時拋錯", async () => {
            dbMock.setUp.mockRejectedValue(new Error("DB down"));

            await expect(system.connectDB())
                .rejects
                .toThrow("Cannnot connect to DB");

            expect(dbMock.setUp).toHaveBeenCalledTimes(5);
        });

        // 測試 getBooks 失敗後重試並成功
        test("getBooks 失敗後重試並成功", async () => {
            const books: BookInfo[] = [{ ISBN: "1", title: "A", author: "a" }];

            dbMock.setUp.mockResolvedValue("OK");

            dbMock.getBooks
                .mockRejectedValueOnce(new Error("fail"))
                .mockResolvedValueOnce(books);

            const res = await system.connectDB();

            expect(res).toBe("OK");
            expect(dbMock.setUp).toHaveBeenCalledTimes(2);
            expect(dbMock.getBooks).toHaveBeenCalledTimes(2);
            expect(system.getItems()).toEqual(books);
        });

        // 測試 getBooks 一直失敗會導致最終拋錯
        test("getBooks 一直失敗會導致最終拋錯", async () => {
            dbMock.setUp.mockResolvedValue("OK");
            dbMock.getBooks.mockRejectedValue(new Error("fail"));

            await expect(system.connectDB())
                .rejects
                .toThrow("Cannnot connect to DB");

            expect(dbMock.setUp).toHaveBeenCalledTimes(5);
        });
    });

    // 測試 addBook 方法
    describe("addBook", () => {
        // 測試成功新增書本時呼叫 hashGenerator 與 db.addBook
        test("成功新增書本時呼叫 hashGenerator 與 db.addBook", async () => {
            hashGenMock.simpleISBN.mockReturnValue("987-65-43210-00-1");
            dbMock.addBook.mockResolvedValue("OK");

            await system.addBook("Book Title", "Author Name");

            expect(hashGenMock.simpleISBN)
                .toHaveBeenCalledWith("000-00-00000-00-0");

            expect(dbMock.addBook).toHaveBeenCalledWith({
                ISBN: "987-65-43210-00-1",
                title: "Book Title",
                author: "Author Name",
            });
        });

        // 測試缺少 title 會拋 Add book failed
        test("缺少 title 會拋 Add book failed", async () => {
            await expect(system.addBook("", "author"))
                .rejects.toThrow("Add book failed");
        });

        // 測試缺少 author 會拋 Add book failed
        test("缺少 author 會拋 Add book failed", async () => {
            await expect(system.addBook("title", ""))
                .rejects.toThrow("Add book failed");
        });

        // 測試 db.addBook 失敗時拋 Add book failed
        test("db.addBook 失敗時拋 Add book failed", async () => {
            hashGenMock.simpleISBN.mockReturnValue("987-65-43210-00-1");
            dbMock.addBook.mockRejectedValue(new Error("DB add fail"));

            await expect(system.addBook("Book Title", "Author Name"))
                .rejects.toThrow("Add book failed");
        });
    });

    // 測試 deleteBook 方法
    describe("deleteBook", () => {
        // 測試成功呼叫 deleteBook
        test("成功呼叫 deleteBook", async () => {
            dbMock.deleteBook.mockResolvedValue("OK");

            await system.deleteBook("123");

            expect(dbMock.deleteBook).toHaveBeenCalledWith("123");
        });

        // 測試空 ISBN 時拋 Delete book failed
        test("空 ISBN 時拋 Delete book failed", async () => {
            await expect(system.deleteBook(""))
                .rejects.toThrow("Delete book failed");
        });

        // 測試 db.deleteBook 失敗時拋 Delete book failed
        test("db.deleteBook 失敗時拋 Delete book failed", async () => {
            dbMock.deleteBook.mockRejectedValue(new Error("DB delete fail"));

            await expect(system.deleteBook("123"))
                .rejects.toThrow("Delete book failed");
        });
    });

    // 測試 process 方法
    describe("process", () => {
        // 測試成功取得資料並更新 items
        test("成功取得資料並更新 items", async () => {
            const books: BookInfo[] = [{ ISBN: "1", title: "A", author: "a" }];
            dbMock.getBooks.mockResolvedValue(books);

            await system.process([]);

            expect(dbMock.getBooks).toHaveBeenCalled();
            expect(system.getItems()).toEqual(books);
        });

        // 測試 db.getBooks 失敗時不拋錯且 items 保持原值
        test("db.getBooks 失敗時不拋錯且 items 保持原值", async () => {
            const initialItems = [{ ISBN: "1", title: "A", author: "a" }] as BookInfo[];
            (system as any).items = initialItems;

            dbMock.getBooks.mockRejectedValue(new Error("DB fail"));

            await expect(system.process([])).resolves.toBeUndefined();
            expect(system.getItems()).toEqual(initialItems);
        });
    });

    // 測試 retryTimes 屬性
    describe("retryTimes", () => {
        // 測試 retryTimes 應該是 5
        test("retryTimes 應該是 5", () => {
            expect(DataBaseSystem.retryTimes).toBe(5);
        });
    });
});