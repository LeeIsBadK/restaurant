// server/server.js
const PROTO_PATH = "./restaurant.proto";
const grpc = require("@grpc/grpc-js");
const protoLoader = require("@grpc/proto-loader");
const { v4: uuidv4 } = require("uuid");

const packageDefinition = protoLoader.loadSync(PROTO_PATH, {
  keepCase: true,
  longs: String,
  enums: String,
  arrays: true,
});
const restaurantProto = grpc.loadPackageDefinition(packageDefinition);

const server = new grpc.Server();

const menu = [
  { id: "a68b823c-7ca6-44bc-b721-fb4d5312cafc", name: "Tomyam Gung", price: 500 },
  { id: "34415c7c-f82d-4e44-88ca-ae2a1aaa92b7", name: "Somtam", price: 60 },
  { id: "8551887c-f82d-4e44-88ca-ae2a1ccc92b7", name: "Pad-Thai", price: 120 },
];

server.addService(restaurantProto.RestaurantService.service, {
  getAllMenu: (_call, cb) => cb(null, { menu }),
  get: (call, cb) => {
    const item = menu.find((m) => m.id === call.request.id);
    if (item) return cb(null, item);
    return cb({ code: grpc.status.NOT_FOUND, details: "Not found" });
  },
  insert: (call, cb) => {
    const item = call.request;
    item.id = uuidv4();
    menu.push(item);
    cb(null, item);
  },
  update: (call, cb) => {
    const item = menu.find((m) => m.id === call.request.id);
    if (!item) return cb({ code: grpc.status.NOT_FOUND, details: "Not found" });
    item.name = call.request.name;
    item.price = call.request.price;
    cb(null, item);
  },
  remove: (call, cb) => {
    const idx = menu.findIndex((m) => m.id === call.request.id);
    if (idx === -1)
      return cb({ code: grpc.status.NOT_FOUND, details: "Not found" });
    menu.splice(idx, 1);
    cb(null, {});
  },
});

// 👇 this is the important part for Docker
server.bindAsync("0.0.0.0:30043", grpc.ServerCredentials.createInsecure(), () => {
  console.log("gRPC server listening on 0.0.0.0:30043");
  server.start();
});
