import { WebSocketServer, WebSocket } from "ws";

const wss = new WebSocketServer({ port: 3000 });

interface User {
    socket: WebSocket,
    room: string,
    username: string
}

let allSockets: User[] = [];

wss.on("connection", (socket) => {
    console.log("New client connected");
    
    socket.on('message', (message) => {
        try {
            const parsedMessage = JSON.parse(message.toString());
            
            if (parsedMessage.type === 'join') {
                const { roomId, username } = parsedMessage.payload;
                console.log(`${username} joined room: ${roomId}`);
                
                // Remove any existing connection for this socket
                allSockets = allSockets.filter(user => user.socket !== socket);
                
                // Add user to the room
                allSockets.push({
                    socket,
                    room: roomId,
                    username: username
                });
                
                // Send join confirmation back to user
                socket.send(JSON.stringify({
                    type: 'system',
                    message: `Welcome to room ${roomId}!`,
                    username: 'System'
                }));
                
                // Notify others in the room that someone joined
                const roomUsers = allSockets.filter(user => user.room === roomId && user.socket !== socket);
                roomUsers.forEach(user => {
                    user.socket.send(JSON.stringify({
                        type: 'system',
                        message: `${username} joined the room`,
                        username: 'System'
                    }));
                });
            }
            
            if (parsedMessage.type === 'chat') {
                const { message: chatMessage, username } = parsedMessage.payload;
                console.log(`${username} sent message: ${chatMessage}`);
                
                const currentUser = allSockets.find(user => user.socket === socket);
                if (!currentUser) {
                    console.log("User not found in any room");
                    return;
                }
                
                const currentUserRoom = currentUser.room;
                console.log(`Broadcasting to room: ${currentUserRoom}`);
                
                // Send message to all users in the same room
                const roomUsers = allSockets.filter(user => user.room === currentUserRoom);
                roomUsers.forEach(user => {
                    user.socket.send(JSON.stringify({
                        type: 'chat',
                        message: chatMessage,
                        username: username,
                        timestamp: Date.now()
                    }));
                });
            }
        } catch (error) {
            console.error("Error parsing message:", error);
        }
    });

    socket.on("close", () => {
        const user = allSockets.find(u => u.socket === socket);
        if (user) {
            console.log(`${user.username} disconnected from room: ${user.room}`);
            
            // Notify others in the room that someone left
            const roomUsers = allSockets.filter(u => u.room === user.room && u.socket !== socket);
            roomUsers.forEach(roomUser => {
                roomUser.socket.send(JSON.stringify({
                    type: 'system',
                    message: `${user.username} left the room`,
                    username: 'System'
                }));
            });
        }
        
        // Remove user from allSockets
        allSockets = allSockets.filter(u => u.socket !== socket);
    });

    socket.on("error", (error) => {
        console.error("WebSocket error:", error);
    });
});

console.log("WebSocket server running on port 3000");