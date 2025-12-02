import Cors from "cors";

const corsOptions = {
    origin: ["http://localhost:3000", "http://localhost:5500"], // Allow specific origins
    methods: ["GET", "POST", "PUT", "DELETE"], // Define allowed methods
    allowedHeaders: ["Content-Type", "Authorization", "refresh-token"], // Define allowed headers
    // credentials: true, // Allow cookies and credentials to be sent
    optionsSuccessStatus: 200, // Legacy browsers (IE11) support for success status
};

export default Cors(corsOptions);
