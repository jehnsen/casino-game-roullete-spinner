import { useState, useRef } from 'react'
import './App.css'

// Roulette numbers in order on the wheel
const WHEEL_NUMBERS = [
  0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10,
  5, 24, 16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26
]

const RED_NUMBERS = [1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36]

type BetType = 'number' | 'red' | 'black' | 'odd' | 'even' | 'low' | 'high'

interface Bet {
  type: BetType
  value?: number
  amount: number
}

function App() {
  const [balance, setBalance] = useState(1000)
  const [currentBet, setCurrentBet] = useState(10)
  const [bets, setBets] = useState<Bet[]>([])
  const [spinning, setSpinning] = useState(false)
  const [result, setResult] = useState<number | null>(null)
  const [message, setMessage] = useState('')
  const [rotation, setRotation] = useState(0)
  const wheelRef = useRef<HTMLDivElement>(null)

  const getNumberColor = (num: number): string => {
    if (num === 0) return 'green'
    return RED_NUMBERS.includes(num) ? 'red' : 'black'
  }

  const placeBet = (type: BetType, value?: number) => {
    if (spinning) return
    if (currentBet > balance) {
      setMessage('Insufficient balance!')
      return
    }

    const newBet: Bet = { type, amount: currentBet, value }
    setBets([...bets, newBet])
    setBalance(balance - currentBet)
    setMessage(`Bet placed: ${type}${value !== undefined ? ` on ${value}` : ''}`)
  }

  const spin = () => {
    if (spinning || bets.length === 0) {
      if (bets.length === 0) setMessage('Place a bet first!')
      return
    }

    setSpinning(true)
    setResult(null)
    setMessage('Spinning...')

    // Random result
    const winningIndex = Math.floor(Math.random() * WHEEL_NUMBERS.length)
    const winningNumber = WHEEL_NUMBERS[winningIndex]

    // Calculate rotation (5-8 full spins + position)
    const spins = 5 + Math.random() * 3
    const degreesPerNumber = 360 / WHEEL_NUMBERS.length
    const targetRotation = spins * 360 + (winningIndex * degreesPerNumber)

    setRotation(prev => prev + targetRotation)

    setTimeout(() => {
      setSpinning(false)
      setResult(winningNumber)

      // Calculate winnings
      let winnings = 0
      const color = getNumberColor(winningNumber)

      bets.forEach(bet => {
        let won = false
        let multiplier = 0

        switch (bet.type) {
          case 'number':
            if (bet.value === winningNumber) {
              won = true
              multiplier = 35
            }
            break
          case 'red':
            if (color === 'red') {
              won = true
              multiplier = 1
            }
            break
          case 'black':
            if (color === 'black') {
              won = true
              multiplier = 1
            }
            break
          case 'odd':
            if (winningNumber !== 0 && winningNumber % 2 === 1) {
              won = true
              multiplier = 1
            }
            break
          case 'even':
            if (winningNumber !== 0 && winningNumber % 2 === 0) {
              won = true
              multiplier = 1
            }
            break
          case 'low':
            if (winningNumber >= 1 && winningNumber <= 18) {
              won = true
              multiplier = 1
            }
            break
          case 'high':
            if (winningNumber >= 19 && winningNumber <= 36) {
              won = true
              multiplier = 1
            }
            break
        }

        if (won) {
          winnings += bet.amount + (bet.amount * multiplier)
        }
      })

      setBalance(prev => prev + winnings)
      setBets([])

      if (winnings > 0) {
        setMessage(`🎉 ${winningNumber} ${color.toUpperCase()}! You won $${winnings}!`)
      } else {
        setMessage(`${winningNumber} ${color.toUpperCase()}. Better luck next time!`)
      }
    }, 4000)
  }

  const clearBets = () => {
    if (spinning) return
    const totalBets = bets.reduce((sum, bet) => sum + bet.amount, 0)
    setBalance(balance + totalBets)
    setBets([])
    setMessage('Bets cleared')
  }

  return (
    <div className="min-h-screen p-4 md:p-8">
      <h1 className="text-4xl md:text-5xl font-bold text-center text-yellow-400 mb-8 drop-shadow-lg">
        🎰 Casino Roulette
      </h1>

      {/* Balance & Controls */}
      <div className="flex flex-wrap justify-center gap-4 mb-6">
        <div className="bg-gray-800 rounded-lg px-6 py-3 text-white">
          <span className="text-gray-400">Balance: </span>
          <span className="text-2xl font-bold text-green-400">${balance}</span>
        </div>
        <div className="flex items-center gap-2 bg-gray-800 rounded-lg px-4 py-2">
          <span className="text-gray-400">Bet:</span>
          <button
            onClick={() => setCurrentBet(Math.max(1, currentBet - 10))}
            className="bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded"
          >
            -
          </button>
          <span className="text-xl font-bold text-white w-16 text-center">${currentBet}</span>
          <button
            onClick={() => setCurrentBet(currentBet + 10)}
            className="bg-green-600 hover:bg-green-700 text-white px-3 py-1 rounded"
          >
            +
          </button>
        </div>
      </div>

      {/* Wheel */}
      <div className="flex justify-center mb-8">
        <div className="relative">
          {/* Pointer */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-2 z-10">
            <div className="w-0 h-0 border-l-[15px] border-r-[15px] border-t-[30px] border-l-transparent border-r-transparent border-t-yellow-400"></div>
          </div>

          {/* Wheel */}
          <div
            ref={wheelRef}
            className="w-72 h-72 md:w-96 md:h-96 rounded-full relative border-8 border-yellow-600 shadow-2xl"
            style={{
              transform: `rotate(${rotation}deg)`,
              transition: spinning ? 'transform 4s cubic-bezier(0.17, 0.67, 0.12, 0.99)' : 'none',
              background: 'conic-gradient(from 0deg, ' +
                WHEEL_NUMBERS.map((num, i) => {
                  const color = num === 0 ? '#16a34a' : RED_NUMBERS.includes(num) ? '#dc2626' : '#1f2937'
                  const start = (i / WHEEL_NUMBERS.length) * 100
                  const end = ((i + 1) / WHEEL_NUMBERS.length) * 100
                  return `${color} ${start}% ${end}%`
                }).join(', ') + ')'
            }}
          >
            {/* Center */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-16 h-16 md:w-24 md:h-24 bg-gray-900 rounded-full border-4 border-yellow-600 flex items-center justify-center">
              <span className="text-yellow-400 text-xl md:text-2xl font-bold">
                {result !== null ? result : '?'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Message */}
      <div className="text-center text-xl text-white mb-6 h-8">
        {message}
      </div>

      {/* Action Buttons */}
      <div className="flex justify-center gap-4 mb-8">
        <button
          onClick={spin}
          disabled={spinning || bets.length === 0}
          className="bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-600 hover:to-yellow-700 disabled:from-gray-500 disabled:to-gray-600 text-black font-bold py-3 px-8 rounded-lg text-xl shadow-lg transform hover:scale-105 transition-all"
        >
          {spinning ? 'SPINNING...' : 'SPIN'}
        </button>
        <button
          onClick={clearBets}
          disabled={spinning || bets.length === 0}
          className="bg-gray-600 hover:bg-gray-700 disabled:bg-gray-800 text-white font-bold py-3 px-6 rounded-lg shadow-lg"
        >
          Clear Bets
        </button>
      </div>

      {/* Current Bets */}
      {bets.length > 0 && (
        <div className="max-w-md mx-auto mb-6 bg-gray-800 rounded-lg p-4">
          <h3 className="text-yellow-400 font-bold mb-2">Current Bets:</h3>
          {bets.map((bet, i) => (
            <div key={i} className="text-white text-sm">
              ${bet.amount} on {bet.type}{bet.value !== undefined ? ` (${bet.value})` : ''}
            </div>
          ))}
        </div>
      )}

      {/* Betting Options */}
      <div className="max-w-4xl mx-auto">
        {/* Outside Bets */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-6">
          <button onClick={() => placeBet('red')} className="bg-red-600 hover:bg-red-700 text-white py-3 rounded-lg font-bold">
            RED
          </button>
          <button onClick={() => placeBet('black')} className="bg-gray-800 hover:bg-gray-900 text-white py-3 rounded-lg font-bold border-2 border-gray-600">
            BLACK
          </button>
          <button onClick={() => placeBet('odd')} className="bg-purple-600 hover:bg-purple-700 text-white py-3 rounded-lg font-bold">
            ODD
          </button>
          <button onClick={() => placeBet('even')} className="bg-purple-600 hover:bg-purple-700 text-white py-3 rounded-lg font-bold">
            EVEN
          </button>
          <button onClick={() => placeBet('low')} className="bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-lg font-bold">
            1-18
          </button>
          <button onClick={() => placeBet('high')} className="bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-lg font-bold">
            19-36
          </button>
        </div>

        {/* Number Grid */}
        <div className="bg-green-800 p-4 rounded-lg">
          <h3 className="text-white text-center font-bold mb-3">Straight Bets (35:1)</h3>
          <div className="grid grid-cols-6 md:grid-cols-12 gap-1">
            <button
              onClick={() => placeBet('number', 0)}
              className="bg-green-600 hover:bg-green-700 text-white py-2 rounded font-bold text-sm col-span-6 md:col-span-12"
            >
              0
            </button>
            {Array.from({ length: 36 }, (_, i) => i + 1).map(num => (
              <button
                key={num}
                onClick={() => placeBet('number', num)}
                className={`${
                  RED_NUMBERS.includes(num)
                    ? 'bg-red-600 hover:bg-red-700'
                    : 'bg-gray-800 hover:bg-gray-900'
                } text-white py-2 rounded font-bold text-sm`}
              >
                {num}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export default App
