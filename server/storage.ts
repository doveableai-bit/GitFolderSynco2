// Storage interface for future CRUD operations
// Currently not used by GitSync MVP

export interface IStorage {
  // Add storage methods here as needed
}

export class MemStorage implements IStorage {
  constructor() {
    // Initialize storage here
  }
}

export const storage = new MemStorage();
