class ObjectId {
    private id: string;

    private static counter: number = Math.floor(Math.random() * 0xffffff); // Initialize with random 3-byte value
    private static readonly machineId: number = Math.floor(Math.random() * 0xffffff); // Random machine ID
    private static readonly processId: number = Math.floor(Math.random() * 0xffff); // Random process ID

    constructor() {
        this.id = this.generate();
    }

    // Function to generate a MongoDB-like ObjectId
    private generate(): string {
        const timestamp = Math.floor(Date.now() / 1000).toString(16).padStart(8, '0'); // 4-byte timestamp in hex

        const machineId = ObjectId.machineId.toString(16).padStart(6, '0'); // 3-byte machine identifier
        const processId = ObjectId.processId.toString(16).padStart(4, '0'); // 2-byte process identifier

        const counter = (ObjectId.counter++).toString(16).padStart(6, '0'); // 3-byte counter, auto-incremented
        if (ObjectId.counter > 0xffffff) ObjectId.counter = 0; // Reset the counter after it overflows

        return timestamp + machineId + processId + counter;
    }

    // Method to return the generated ObjectId
    public toString(): string {
        return this.id;
    }

    // Static method to create a new ObjectId directly
    public static create(): string {
        return new ObjectId().toString();
    }

    // Static method to validate if a string is a valid ObjectId
    public static isValid(id: string): boolean {
        return /^[a-fA-F0-9]{24}$/.test(id); // MongoDB ObjectId is 24 hex characters long
    }
}

// Exporting the class as a named export
export { ObjectId };
