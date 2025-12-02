const path = require("path");
const nodeExternals = require("webpack-node-externals");

module.exports = {
    entry: "./src/handler.ts", // Update to your entry file
    target: "node",
    externals: [nodeExternals()],
    mode: "production",
    resolve: {
        extensions: [".js", ".ts"],
    },
    output: {
        libraryTarget: "commonjs2",
        path: path.join(__dirname, ".webpack"),
        filename: "handler.js",
    },
    module: {
        rules: [
            {
                test: /\.ts$/,
                loader: "ts-loader",
                exclude: [/node_modules/],
            },
        ],
    },
};
