import { HashGenerator } from "./HashGenerator";
describe("HashGenerator", () => {
    let generator: HashGenerator;
    beforeEach(() => {
            generator = new HashGenerator();
    });
    

    describe('g', () => {
        test('characterNum > 0', () => {
            const result = generator.g(5);
            expect(result).toHaveLength(5);
            expect(/^[A-Z]+$/.test(result)).toBe(true);
        });

        test('characterNum <= 0', () => {
            const errorMsg = "Hash number can't less than 0";
            expect(() => generator.g(-1)).toThrow(errorMsg);
            expect(() => generator.g(0)).toThrow(errorMsg);
        });

    });

    describe('simpleISBN', () => {
        test("pattern: ----------", () => {
            const pattern = "----------";
            const result = generator.simpleISBN(pattern);
            expect(result.length).toBe(pattern.length);
            expect(result).toBe(pattern); 
        });

        test("pattern: 123465fsd", () => {
            const pattern = "123465fsd";
            const result = generator.simpleISBN(pattern);
            expect(result.length).toBe(pattern.length);
            expect(/^[0-9]+$/.test(result)).toBe(true); 
        });

        test("pattern: 12-34-56-fjkldsf-djkflds", () => {
            const pattern = "12-34-56-fjkldsf-djkflds";
            const result = generator.simpleISBN(pattern);
            expect(result.length).toBe(pattern.length);
            expect(/^[0-9-]+$/.test(result)).toBe(true); 
            // 驗證 - 位置保持不變
            for (let i = 0; i < pattern.length; i++) {
                if (pattern[i] === '-') {
                    expect(result[i]).toBe('-');
                }
            }
        });
    });
});
