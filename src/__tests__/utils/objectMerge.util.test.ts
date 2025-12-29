import { merge } from '../../utils/objectMerge.util';

describe('objectMerge.util', () => {
  describe('merge', () => {
    describe('when merging simple objects', () => {
      it('should add new keys from source to target', () => {
        const target = { a: 1 };
        const source = { b: 2 };
        
        merge(target, source);
        
        expect(target).toEqual({ a: 1, b: 2 });
      });

      it('should convert existing primitive to array when same key exists', () => {
        const target = { a: 1 };
        const source = { a: 2 };
        
        merge(target, source);
        
        expect(target).toEqual({ a: [1, 2] });
      });
    });

    describe('when merging arrays', () => {
      it('should push source array items into target array', () => {
        const target = { items: [1, 2] };
        const source = { items: [3, 4] };
        
        merge(target, source);
        
        expect(target).toEqual({ items: [1, 2, 3, 4] });
      });

      it('should push single value into target array', () => {
        const target = { items: [1, 2] };
        const source = { items: 3 };
        
        merge(target, source);
        
        expect(target).toEqual({ items: [1, 2, 3] });
      });

      it('should convert primitive to array and spread source array', () => {
        const target = { items: 1 };
        const source = { items: [2, 3] };
        
        merge(target, source);
        
        expect(target).toEqual({ items: [1, 2, 3] });
      });
    });

    describe('when merging nested objects', () => {
      it('should recursively merge nested objects', () => {
        const target = { 
          nested: { a: 1 } 
        };
        const source = { 
          nested: { b: 2 } 
        };
        
        merge(target, source);
        
        expect(target).toEqual({ 
          nested: { a: 1, b: 2 } 
        });
      });

      it('should handle deeply nested objects', () => {
        const target = { 
          level1: { 
            level2: { a: 1 } 
          } 
        };
        const source = { 
          level1: { 
            level2: { b: 2 } 
          } 
        };
        
        merge(target, source);
        
        expect(target).toEqual({ 
          level1: { 
            level2: { a: 1, b: 2 } 
          } 
        });
      });
    });

    describe('edge cases', () => {
      it('should handle empty source object', () => {
        const target = { a: 1 };
        const source = {};
        
        merge(target, source);
        
        expect(target).toEqual({ a: 1 });
      });

      it('should handle empty target object', () => {
        const target = {};
        const source = { a: 1 };
        
        merge(target, source);
        
        expect(target).toEqual({ a: 1 });
      });

      it('should not treat null as object', () => {
        const target = { a: null };
        const source = { a: { b: 1 } };
        
        merge(target, source);
        
        // null is not an object, so it becomes [null, { b: 1 }]
        expect(target).toEqual({ a: [null, { b: 1 }] });
      });

      it('should not treat arrays as objects for recursive merge', () => {
        const target = { a: { nested: true } };
        const source = { a: [1, 2] };
        
        merge(target, source);
        
        expect(target).toEqual({ a: [{ nested: true }, 1, 2] });
      });
    });
  });
});
