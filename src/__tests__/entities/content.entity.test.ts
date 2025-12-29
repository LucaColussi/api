import Content from '../../entities/content.entity';

describe('Content Entity', () => {
  describe('editable', () => {
    it('should return description as the only editable field', () => {
      const editable = Content.editable();
      
      expect(editable).toContain('description');
      expect(editable).toHaveLength(1);
    });
  });

  describe('Field assignment', () => {
    it('should allow setting id', () => {
      const content = new Content();
      content.id = 1;
      
      expect(content.id).toBe(1);
    });

    it('should allow setting description', () => {
      const content = new Content();
      content.description = 'Test description for content';
      
      expect(content.description).toBe('Test description for content');
    });

    it('should allow setting votes_count', () => {
      const content = new Content();
      content.votes_count = 42;
      
      expect(content.votes_count).toBe(42);
    });

    it('should allow setting has_voted', () => {
      const content = new Content();
      content.has_voted = true;
      
      expect(content.has_voted).toBe(true);
    });

    it('should allow setting dates', () => {
      const content = new Content();
      const createdAt = new Date('2024-01-01');
      const deletedAt = new Date('2024-06-01');
      
      content.created_at = createdAt;
      content.deleted_at = deletedAt;
      
      expect(content.created_at).toEqual(createdAt);
      expect(content.deleted_at).toEqual(deletedAt);
    });

    it('should handle long descriptions up to 2000 characters', () => {
      const content = new Content();
      const longDescription = 'A'.repeat(2000);
      
      content.description = longDescription;
      
      expect(content.description).toHaveLength(2000);
    });
  });

  describe('Relationships', () => {
    it('should initialize with undefined author', () => {
      const content = new Content();
      
      expect(content.author).toBeUndefined();
    });

    it('should initialize with undefined votes', () => {
      const content = new Content();
      
      expect(content.votes).toBeUndefined();
    });

    it('should allow setting author', () => {
      const content = new Content();
      const mockAuthor = { id: 1, email: 'author@example.com' } as any;
      
      content.author = mockAuthor;
      
      expect(content.author).toEqual(mockAuthor);
    });

    it('should allow setting votes array', () => {
      const content = new Content();
      const mockVoters = [
        { id: 1, email: 'user1@example.com' },
        { id: 2, email: 'user2@example.com' },
      ] as any[];
      
      content.votes = mockVoters;
      
      expect(content.votes).toHaveLength(2);
      expect(content.votes).toEqual(mockVoters);
    });
  });
});
