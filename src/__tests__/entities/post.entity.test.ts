import { PostCategoryType } from '../../entities/post.entity';

describe('Post Entity', () => {
  describe('PostCategoryType enum', () => {
    it('should have HURRICANE category', () => {
      expect(PostCategoryType.HURRICANE).toBe('hurricane');
    });

    it('should have FLOOD category', () => {
      expect(PostCategoryType.FLOOD).toBe('flood');
    });

    it('should have FIRE category', () => {
      expect(PostCategoryType.FIRE).toBe('fire');
    });

    it('should have EARTHQUAKE category', () => {
      expect(PostCategoryType.EARTHQUAKE).toBe('earthquake');
    });

    it('should have POLLUTION category', () => {
      expect(PostCategoryType.POLLUTION).toBe('pollution');
    });

    it('should have STORM category', () => {
      expect(PostCategoryType.STORM).toBe('storm');
    });

    it('should have EMERGENCY category', () => {
      expect(PostCategoryType.EMERGENCY).toBe('emergency');
    });

    it('should have OTHER category', () => {
      expect(PostCategoryType.OTHER).toBe('other');
    });

    it('should have exactly 8 categories', () => {
      const categoryValues = Object.values(PostCategoryType);
      expect(categoryValues).toHaveLength(8);
    });

    it('should have all valid category values', () => {
      const expectedCategories = [
        'hurricane',
        'flood',
        'fire',
        'earthquake',
        'pollution',
        'storm',
        'emergency',
        'other',
      ];
      const actualCategories = Object.values(PostCategoryType);
      
      expect(actualCategories.sort()).toEqual(expectedCategories.sort());
    });
  });

  describe('Category type safety', () => {
    it('should allow assignment of valid category types', () => {
      const categories: PostCategoryType[] = [
        PostCategoryType.HURRICANE,
        PostCategoryType.FLOOD,
        PostCategoryType.FIRE,
        PostCategoryType.EARTHQUAKE,
        PostCategoryType.POLLUTION,
        PostCategoryType.STORM,
        PostCategoryType.EMERGENCY,
        PostCategoryType.OTHER,
      ];

      expect(categories).toHaveLength(8);
      categories.forEach((category) => {
        expect(typeof category).toBe('string');
      });
    });
  });
});
