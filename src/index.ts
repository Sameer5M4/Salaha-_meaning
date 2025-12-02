import http from "http";
import app from "./app"; // Your App class
import config from "./common/config/config";

// Use the port from the config or a default
const PORT = config.port;

console.log(PORT);
const server = http.createServer(app);

server.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});


