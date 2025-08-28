"use client"

import type React from "react"
import { useEffect, useRef, useState } from "react"

interface Message {
  id: string
  text: string
  username: string
  timestamp: number
  isOwn: boolean
}

function App() {
  const [messages, setMessages] = useState<Message[]>([])
  const [currentRoom, setCurrentRoom] = useState<string>("")
  const [isConnected, setIsConnected] = useState(false)
  const [roomInput, setRoomInput] = useState("")
  const [username, setUsername] = useState("")
  const [usernameInput, setUsernameInput] = useState("")
  const [isTyping, setIsTyping] = useState(false)
  const [showEmojiPicker, setShowEmojiPicker] = useState(false)
  const [showGamesSidebar, setShowGamesSidebar] = useState(false)
  const [currentGame, setCurrentGame] = useState<string | null>(null)

  // Tic-tac-toe game state
  const [ticTacToeBoard, setTicTacToeBoard] = useState<(string | null)[]>(Array(9).fill(null))
  const [ticTacToeIsX, setTicTacToeIsX] = useState(true)
  const [ticTacToeWinner, setTicTacToeWinner] = useState<string | null>(null)

  // Number guessing game state
  const [targetNumber, setTargetNumber] = useState<number>(Math.floor(Math.random() * 100) + 1)
  const [guessInput, setGuessInput] = useState("")
  const [guesses, setGuesses] = useState<{ guess: number; result: string }[]>([])
  const [gameWon, setGameWon] = useState(false)

  const wsRef = useRef<WebSocket | null>(null)
  const inputRef = useRef<HTMLInputElement | null>(null)
  const messagesEndRef = useRef<HTMLDivElement | null>(null)

  const commonEmojis = [
    "😀",
    "😃",
    "😄",
    "😁",
    "😆",
    "😅",
    "😂",
    "🤣",
    "😊",
    "😇",
    "🙂",
    "🙃",
    "😉",
    "😌",
    "😍",
    "🥰",
    "😘",
    "😗",
    "😙",
    "😚",
    "😋",
    "😛",
    "😝",
    "😜",
    "🤪",
    "🤨",
    "🧐",
    "🤓",
    "😎",
    "🤩",
    "🥳",
    "😏",
    "😒",
    "😞",
    "😔",
    "😟",
    "😕",
    "🙁",
    "☹️",
    "😣",
    "😖",
    "😫",
    "😩",
    "🥺",
    "😢",
    "😭",
    "😤",
    "😠",
    "😡",
    "🤬",
    "🤯",
    "😳",
    "🥵",
    "🥶",
    "😱",
    "😨",
    "😰",
    "😥",
    "😓",
    "🤗",
    "🤔",
    "🤭",
    "🤫",
    "🤥",
    "😶",
    "😐",
    "😑",
    "😬",
    "🙄",
    "😯",
    "😦",
    "😧",
    "😮",
    "😲",
    "🥱",
    "😴",
    "🤤",
    "😪",
    "😵",
    "🤐",
    "🥴",
    "🤢",
    "🤮",
    "🤧",
    "😷",
    "🤒",
    "🤕",
    "🤑",
    "🤠",
    "😈",
    "👿",
    "👹",
    "👺",
    "🤡",
    "💩",
    "👻",
    "💀",
    "☠️",
    "👽",
    "👾",
    "🤖",
    "🎃",
    "😺",
    "😸",
    "😹",
    "😻",
    "😼",
    "😽",
    "🙀",
    "😿",
    "😾",
    "👋",
    "🤚",
    "🖐️",
    "✋",
    "🖖",
    "👌",
    "🤌",
    "🤏",
    "✌️",
    "🤞",
    "🤟",
    "🤘",
    "🤙",
    "👈",
    "👉",
    "👆",
    "🖕",
    "👇",
    "☝️",
    "👍",
    "👎",
    "👊",
    "✊",
    "🤛",
    "🤜",
    "👏",
    "🙌",
    "👐",
    "🤲",
    "🤝",
    "🙏",
    "✍️",
    "💅",
    "🤳",
    "💪",
    "🦾",
    "🦿",
    "🦵",
    "🦶",
    "👂",
    "🦻",
    "👃",
    "🧠",
    "🫀",
    "🫁",
    "🦷",
    "🦴",
    "👀",
    "👁️",
    "👅",
    "👄",
    "💋",
    "🩸",
    "👶",
    "🧒",
    "👦",
    "👧",
  ]

  // Tic-tac-toe game logic
  const checkTicTacToeWinner = (board: (string | null)[]) => {
    const lines = [
      [0, 1, 2],
      [3, 4, 5],
      [6, 7, 8], // rows
      [0, 3, 6],
      [1, 4, 7],
      [2, 5, 8], // columns
      [0, 4, 8],
      [2, 4, 6], // diagonals
    ]

    for (const line of lines) {
      const [a, b, c] = line
      if (board[a] && board[a] === board[b] && board[a] === board[c]) {
        return board[a]
      }
    }

    if (board.every((cell) => cell !== null)) {
      return "tie"
    }

    return null
  }

  const handleTicTacToeClick = (index: number) => {
    if (ticTacToeBoard[index] || ticTacToeWinner) return

    const newBoard = [...ticTacToeBoard]
    newBoard[index] = ticTacToeIsX ? "X" : "O"
    setTicTacToeBoard(newBoard)
    setTicTacToeIsX(!ticTacToeIsX)

    const winner = checkTicTacToeWinner(newBoard)
    if (winner) {
      setTicTacToeWinner(winner)
    }
  }

  const resetTicTacToe = () => {
    setTicTacToeBoard(Array(9).fill(null))
    setTicTacToeIsX(true)
    setTicTacToeWinner(null)
  }

  // Number guessing game logic
  const handleGuess = () => {
    const guess = Number.parseInt(guessInput)
    if (isNaN(guess) || guess < 1 || guess > 100) return

    let result = ""
    if (guess === targetNumber) {
      result = "🎉 Correct!"
      setGameWon(true)
    } else if (guess < targetNumber) {
      result = "📈 Too low!"
    } else {
      result = "📉 Too high!"
    }

    setGuesses([...guesses, { guess, result }])
    setGuessInput("")
  }

  const resetNumberGame = () => {
    setTargetNumber(Math.floor(Math.random() * 100) + 1)
    setGuesses([])
    setGameWon(false)
    setGuessInput("")
  }

  const insertEmoji = (emoji: string) => {
    if (inputRef.current) {
      const currentValue = inputRef.current.value
      const cursorPosition = inputRef.current.selectionStart || currentValue.length
      const newValue = currentValue.slice(0, cursorPosition) + emoji + currentValue.slice(cursorPosition)
      inputRef.current.value = newValue
      inputRef.current.focus()
      setTimeout(() => {
        if (inputRef.current) {
          inputRef.current.setSelectionRange(cursorPosition + emoji.length, cursorPosition + emoji.length)
        }
      }, 0)
    }
    setShowEmojiPicker(false)
  }

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages])

  const connectToRoom = (roomId: string, userName: string) => {
    if (wsRef.current) {
      wsRef.current.close()
    }

    const ws = new WebSocket("ws://localhost:3000")

    ws.onopen = () => {
      setIsConnected(true)
      ws.send(
        JSON.stringify({
          type: "join",
          payload: {
            roomId: roomId,
            username: userName,
          },
        }),
      )
      setCurrentRoom(roomId)
      setUsername(userName)
      setMessages([])
    }

    ws.onmessage = (event) => {
      try {
        const messageData = JSON.parse(event.data)
        const newMessage: Message = {
          id: Date.now() + Math.random().toString(),
          text: messageData.message,
          username: messageData.username,
          timestamp: Date.now(),
          isOwn: messageData.username === userName,
        }
        setMessages((m) => [...m, newMessage])

        if (!newMessage.isOwn) {
          playNotificationSound()
        }
      } catch (error) {
        const newMessage: Message = {
          id: Date.now() + Math.random().toString(),
          text: event.data,
          username: "Unknown",
          timestamp: Date.now(),
          isOwn: false,
        }
        setMessages((m) => [...m, newMessage])
      }
    }

    ws.onclose = () => {
      setIsConnected(false)
      setCurrentRoom("")
      setUsername("")
    }

    ws.onerror = (error) => {
      console.error("WebSocket error:", error)
      setIsConnected(false)
    }

    wsRef.current = ws
  }

  const joinRoom = () => {
    if (roomInput.trim() && usernameInput.trim()) {
      connectToRoom(roomInput.trim(), usernameInput.trim())
      setRoomInput("")
      setUsernameInput("")
    }
  }

  const sendMessage = () => {
    const message = inputRef.current?.value
    if (message && wsRef.current && isConnected && message.trim()) {
      setIsTyping(true)

      wsRef.current.send(
        JSON.stringify({
          type: "chat",
          payload: {
            message: message.trim(),
            username: username,
          },
        }),
      )
      if (inputRef.current) {
        inputRef.current.value = ""
      }
      setTimeout(() => setIsTyping(false), 300)
    }
  }

  const playNotificationSound = () => {
    try {
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)()
      const oscillator = audioContext.createOscillator()
      const gainNode = audioContext.createGain()

      oscillator.connect(gainNode)
      gainNode.connect(audioContext.destination)

      oscillator.frequency.setValueAtTime(520, audioContext.currentTime)
      gainNode.gain.setValueAtTime(0.1, audioContext.currentTime)
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1)

      oscillator.start(audioContext.currentTime)
      oscillator.stop(audioContext.currentTime + 0.1)
    } catch (error) {
      // Silently fail if audio context is not available
    }
  }

  const leaveRoom = () => {
    if (wsRef.current) {
      wsRef.current.close()
    }
    setMessages([])
    setCurrentRoom("")
    setUsername("")
    setIsConnected(false)
  }

  const handleRoomInputKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      joinRoom()
    }
  }

  const handleMessageKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      sendMessage()
    }
  }

  const getSuggestedRooms = () => [
    { name: "general", desc: "General discussion" },
    { name: "development", desc: "Development topics" },
    { name: "design", desc: "Design and creativity" },
    { name: "random", desc: "Random conversations" },
  ]

  useEffect(() => {
    return () => {
      if (wsRef.current) {
        wsRef.current.close()
      }
    }
  }, [])

  return (
    <div className="h-screen bg-white flex flex-col">
      <header className="bg-gray-50 border-b border-gray-200 px-4 py-3 flex-shrink-0">
        <div className="flex items-center justify-between max-w-full">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center">
              <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
                />
              </svg>
            </div>
            <div>
              <h1 className="text-lg font-semibold text-gray-900">Chat</h1>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            {isConnected && (
              <>
                <div className="hidden sm:flex items-center space-x-2 text-sm text-gray-600">
                  <span className="font-medium">{username}</span>
                  <span className="text-gray-400">in</span>
                  <span className="font-medium text-blue-600">#{currentRoom}</span>
                  <div className="w-2 h-2 bg-green-500 rounded-full ml-2"></div>
                </div>
                <div className="flex items-center space-x-1">
                  <button
                    onClick={() => setShowGamesSidebar(!showGamesSidebar)}
                    className={`text-sm px-3 py-1.5 rounded-md font-medium transition-colors ${
                      showGamesSidebar
                        ? "bg-blue-100 text-blue-700 hover:bg-blue-200"
                        : "text-gray-600 hover:text-blue-600 hover:bg-blue-50"
                    }`}
                  >
                    Games
                  </button>
                  <button
                    onClick={leaveRoom}
                    className="text-sm text-gray-600 hover:text-red-600 px-3 py-1.5 rounded-md hover:bg-red-50 font-medium transition-colors"
                  >
                    Leave
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </header>

      {!isConnected ? (
        <div className="flex-1 flex items-center justify-center p-6">
          <div className="bg-white border border-gray-200 rounded-lg p-6 w-full max-w-md">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Join Chat</h2>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Username</label>
                <input
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  type="text"
                  placeholder="Enter username"
                  value={usernameInput}
                  onChange={(e) => setUsernameInput(e.target.value)}
                  onKeyPress={handleRoomInputKeyPress}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Room</label>
                <input
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  type="text"
                  placeholder="Enter room name"
                  value={roomInput}
                  onChange={(e) => setRoomInput(e.target.value)}
                  onKeyPress={handleRoomInputKeyPress}
                />
              </div>

              <button
                onClick={joinRoom}
                disabled={!roomInput.trim() || !usernameInput.trim()}
                className="w-full bg-blue-500 hover:bg-blue-600 disabled:bg-gray-300 disabled:cursor-not-allowed text-white py-2 rounded-md font-medium"
              >
                Join Room
              </button>

              <div className="mt-6">
                <p className="text-sm font-medium text-gray-700 mb-2">Quick join:</p>
                <div className="grid grid-cols-2 gap-2">
                  {getSuggestedRooms().map((room) => (
                    <button
                      key={room.name}
                      onClick={() => usernameInput.trim() && connectToRoom(room.name, usernameInput.trim())}
                      disabled={!usernameInput.trim()}
                      className="p-2 text-left bg-gray-50 hover:bg-gray-100 disabled:bg-gray-50 disabled:cursor-not-allowed border border-gray-200 rounded text-sm"
                    >
                      <div className="font-medium text-gray-900">#{room.name}</div>
                      <div className="text-xs text-gray-500">{room.desc}</div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="flex-1 flex min-h-0">
          <div className={`flex flex-col min-h-0 ${showGamesSidebar ? "flex-1" : "w-full"}`}>
            <div className="flex-1 overflow-y-auto p-4 bg-gray-50">
              <div className={`mx-auto space-y-3 ${showGamesSidebar ? "max-w-2xl" : "max-w-4xl"}`}>
                {messages.length === 0 ? (
                  <div className="text-center text-gray-500 mt-20">
                    <div className="text-lg font-medium text-gray-900 mb-2">Welcome to #{currentRoom}</div>
                    <p className="text-gray-500">Start chatting by sending a message below</p>
                  </div>
                ) : (
                  messages.map((message) => (
                    <div key={message.id} className={`flex ${message.isOwn ? "justify-end" : "justify-start"}`}>
                      <div
                        className={`max-w-xs lg:max-w-sm break-words ${
                          message.isOwn
                            ? "bg-blue-500 text-white rounded-l-lg rounded-tr-lg"
                            : "bg-white text-gray-900 rounded-r-lg rounded-tl-lg border border-gray-200"
                        } px-3 py-2 shadow-sm`}
                      >
                        {!message.isOwn && (
                          <div className="text-xs font-medium text-gray-600 mb-1">{message.username}</div>
                        )}

                        <div className="text-sm leading-relaxed">{message.text}</div>

                        <div className={`text-xs mt-1 ${message.isOwn ? "text-blue-100" : "text-gray-400"}`}>
                          {new Date(message.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                        </div>
                      </div>
                    </div>
                  ))
                )}
                <div ref={messagesEndRef} />
              </div>
            </div>

            <div className="bg-white border-t border-gray-200 p-4 flex-shrink-0">
              <div className={`mx-auto ${showGamesSidebar ? "max-w-2xl" : "max-w-4xl"}`}>
                {isTyping && (
                  <div className="flex items-center space-x-2 text-gray-500 text-sm mb-3">
                    <div className="flex space-x-1">
                      <div className="w-1 h-1 bg-gray-400 rounded-full animate-bounce"></div>
                      <div
                        className="w-1 h-1 bg-gray-400 rounded-full animate-bounce"
                        style={{ animationDelay: "0.1s" }}
                      ></div>
                      <div
                        className="w-1 h-1 bg-gray-400 rounded-full animate-bounce"
                        style={{ animationDelay: "0.2s" }}
                      ></div>
                    </div>
                    <span>Sending...</span>
                  </div>
                )}

                {showEmojiPicker && (
                  <div className="absolute bottom-20 left-4 right-4 sm:left-4 sm:right-auto sm:w-80 bg-white border border-gray-200 rounded-lg shadow-xl p-3 max-h-60 overflow-y-auto z-50">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-gray-700">Pick an emoji</span>
                      <button onClick={() => setShowEmojiPicker(false)} className="text-gray-400 hover:text-gray-600">
                        ✕
                      </button>
                    </div>
                    <div className="grid grid-cols-8 gap-1">
                      {commonEmojis.map((emoji, index) => (
                        <button
                          key={index}
                          onClick={() => insertEmoji(emoji)}
                          className="w-8 h-8 flex items-center justify-center hover:bg-gray-100 rounded text-lg transition-colors"
                        >
                          {emoji}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex space-x-2">
                  <button
                    onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                    className={`px-3 py-2 rounded-md font-medium transition-colors ${
                      showEmojiPicker ? "bg-blue-100 text-blue-700" : "bg-gray-100 hover:bg-gray-200 text-gray-600"
                    }`}
                    title="Add emoji"
                  >
                    😀
                  </button>
                  <input
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                    type="text"
                    placeholder="Type a message..."
                    ref={inputRef}
                    onKeyPress={handleMessageKeyPress}
                    disabled={!isConnected}
                  />
                  <button
                    onClick={sendMessage}
                    disabled={!isConnected}
                    className="bg-blue-500 hover:bg-blue-600 disabled:bg-gray-300 disabled:cursor-not-allowed text-white px-4 py-2 rounded-md font-medium transition-colors"
                  >
                    Send
                  </button>
                </div>
              </div>
            </div>
          </div>

          {showGamesSidebar && (
            <div className="w-80 bg-gray-50 border-l border-gray-200 flex-shrink-0 hidden sm:block">
              <div className="h-full overflow-y-auto p-4">
                <div className="mb-4">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-lg font-semibold text-gray-900">Mini Games</h3>
                    <button
                      onClick={() => setShowGamesSidebar(false)}
                      className="text-gray-400 hover:text-gray-600 p-1"
                    >
                      ✕
                    </button>
                  </div>

                  {!currentGame && (
                    <div className="space-y-3">
                      <button
                        onClick={() => setCurrentGame("tic-tac-toe")}
                        className="w-full text-left p-4 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 hover:border-gray-300 transition-all"
                      >
                        <div className="font-medium text-gray-900 mb-1">🎯 Tic-Tac-Toe</div>
                        <div className="text-sm text-gray-500">Classic 3x3 strategy game</div>
                      </button>
                      <button
                        onClick={() => setCurrentGame("number-guess")}
                        className="w-full text-left p-4 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 hover:border-gray-300 transition-all"
                      >
                        <div className="font-medium text-gray-900 mb-1">🔢 Number Guessing</div>
                        <div className="text-sm text-gray-500">Guess the number 1-100</div>
                      </button>
                    </div>
                  )}

                  {currentGame === "tic-tac-toe" && (
                    <div className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm">
                      <div className="flex items-center justify-between mb-4">
                        <h4 className="font-medium text-gray-900">🎯 Tic-Tac-Toe</h4>
                        <button onClick={() => setCurrentGame(null)} className="text-gray-400 hover:text-gray-600 p-1">
                          ✕
                        </button>
                      </div>

                      {ticTacToeWinner && (
                        <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg text-center">
                          <div className="text-sm font-medium text-green-800">
                            {ticTacToeWinner === "tie" ? "🤝 It's a tie!" : `🎉 ${ticTacToeWinner} wins!`}
                          </div>
                        </div>
                      )}

                      <div className="grid grid-cols-3 gap-2 mb-4">
                        {ticTacToeBoard.map((cell, index) => (
                          <button
                            key={index}
                            onClick={() => handleTicTacToeClick(index)}
                            className="w-16 h-16 bg-gray-50 border-2 border-gray-200 rounded-lg flex items-center justify-center text-xl font-bold hover:bg-gray-100 hover:border-gray-300 transition-all"
                            disabled={!!ticTacToeWinner}
                          >
                            {cell}
                          </button>
                        ))}
                      </div>

                      <div className="flex justify-between items-center">
                        <div className="text-sm text-gray-600">
                          Current player: <span className="font-medium">{ticTacToeIsX ? "X" : "O"}</span>
                        </div>
                        <button
                          onClick={resetTicTacToe}
                          className="text-sm bg-blue-500 text-white px-3 py-1.5 rounded-md hover:bg-blue-600 transition-colors"
                        >
                          Reset
                        </button>
                      </div>
                    </div>
                  )}

                  {currentGame === "number-guess" && (
                    <div className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm">
                      <div className="flex items-center justify-between mb-4">
                        <h4 className="font-medium text-gray-900">🔢 Number Guessing</h4>
                        <button onClick={() => setCurrentGame(null)} className="text-gray-400 hover:text-gray-600 p-1">
                          ✕
                        </button>
                      </div>

                      <div className="mb-4">
                        <p className="text-sm text-gray-600 mb-3">Guess a number between 1-100:</p>
                        <div className="flex space-x-2">
                          <input
                            type="number"
                            min="1"
                            max="100"
                            value={guessInput}
                            onChange={(e) => setGuessInput(e.target.value)}
                            onKeyPress={(e) => e.key === "Enter" && handleGuess()}
                            className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            placeholder="Enter guess"
                            disabled={gameWon}
                          />
                          <button
                            onClick={handleGuess}
                            disabled={gameWon || !guessInput}
                            className="bg-blue-500 text-white px-3 py-2 rounded-md text-sm hover:bg-blue-600 disabled:bg-gray-300 transition-colors"
                          >
                            Guess
                          </button>
                        </div>
                      </div>

                      <div className="mb-4">
                        <div className="text-sm font-medium text-gray-700 mb-2">Attempts: {guesses.length}</div>
                        <div className="max-h-32 overflow-y-auto bg-gray-50 rounded-md p-2">
                          {guesses.length === 0 ? (
                            <div className="text-sm text-gray-500 text-center py-2">No guesses yet</div>
                          ) : (
                            guesses.map((guess, index) => (
                              <div key={index} className="text-sm py-1 flex justify-between">
                                <span className="font-medium">{guess.guess}</span>
                                <span>{guess.result}</span>
                              </div>
                            ))
                          )}
                        </div>
                      </div>

                      <button
                        onClick={resetNumberGame}
                        className="w-full bg-blue-500 text-white py-2 rounded-md hover:bg-blue-600 text-sm font-medium transition-colors"
                      >
                        New Game
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default App
