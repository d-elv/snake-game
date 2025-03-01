import React, { useState, useEffect, useRef, useCallback } from "react";
import { TouchableOpacity, Text, View, Platform, Modal } from "react-native";
import Snake_Head_V2 from "@/assets/images/Snake_Head_V2.svg";
import PickupAppleRedV1 from "@/assets/images/Pickup_Apple_Red_V1.svg";
import * as SecureStore from "expo-secure-store";
import { arrowStyles, gridStyles, modalStyles, styles } from "./styles";
import { GRID_SIZE_OPTIONS } from "@/constants/contants";
import { CELL_SIZE } from "@/constants/contants";
import {
  createGrid,
  generatePlayerStart,
  generatePickup,
  extendSnake,
  movePlayer,
  boundaryOrSnakeCheck,
  getInitialGameSpeed,
  storeGameSpeed,
  getGameSpeedFromMemory,
  commitHighScore,
} from "@/utils/gameUtils";

function SnakeHead({ playerDirection }: { playerDirection: string }) {
  const rotation = playerDirection || "right";

  function getRotation() {
    switch (rotation) {
      case "up":
        return "0deg";
      case "right":
        return "90deg";
      case "down":
        return "180deg";
      case "left":
        return "-90deg";
      default:
        return "90deg";
    }
  }
  return (
    <View
      style={[
        {
          transform: [{ rotate: getRotation() }],
        },
      ]}
    >
      <Snake_Head_V2 width={CELL_SIZE} height={CELL_SIZE} />
    </View>
  );
}

function Pickup() {
  return (
    <View>
      <PickupAppleRedV1 width={CELL_SIZE} height={CELL_SIZE} />
    </View>
  );
}

type DisplayGrid = {
  playerLocations: number[][];
  pickupLocation: number[];
  playerDirection: string;
  GRID: number[][];
};

function DisplayGrid({
  playerLocations,
  pickupLocation,
  playerDirection,
  GRID,
}: DisplayGrid) {
  function renderCell(rowIndex: number, colIndex: number) {
    if (
      rowIndex === playerLocations[0][0] &&
      colIndex === playerLocations[0][1]
    ) {
      return (
        <SnakeHead
          key={`${rowIndex}-${colIndex}`}
          playerDirection={playerDirection}
        />
      );
    }

    // Matches body of snake (playerLocations that aren't the head)
    if (
      playerLocations.some(
        (segment) => segment[0] === rowIndex && segment[1] === colIndex
      )
    ) {
      return (
        <View
          key={`${rowIndex}-${colIndex}`}
          style={[gridStyles.cell, gridStyles.snakeBody]}
        />
      );
    }

    // Matches pickup location
    if (pickupLocation[0] === rowIndex && pickupLocation[1] === colIndex) {
      return (
        <View key={`${rowIndex}-${colIndex}`}>
          <Pickup />
        </View>
      );
    }

    return <View key={`${rowIndex}-${colIndex}`} style={gridStyles.cell} />;
  }

  return (
    <View style={gridStyles.wrapper}>
      <View style={gridStyles.container}>
        {GRID.map((row, rowIndex) => (
          <View key={`row-${rowIndex}`} style={gridStyles.row}>
            {row.map((_, colIndex) => renderCell(rowIndex, colIndex))}
          </View>
        ))}
      </View>
    </View>
  );
}

type SpeedButton = {
  onPress: () => void;
  speed: string;
};
function SpeedButton({ onPress, speed }: SpeedButton) {
  return (
    <TouchableOpacity onPress={onPress} style={modalStyles.speedButton}>
      <Text style={modalStyles.buttonText}>{speed}</Text>
    </TouchableOpacity>
  );
}

function ResetButton({
  resetGame,
  message,
}: {
  resetGame: () => void;
  message: string;
}) {
  return (
    <TouchableOpacity
      onPress={() => resetGame()}
      style={styles.buttonResetContainer}
    >
      <Text style={styles.resetText}>{message}</Text>
    </TouchableOpacity>
  );
}

type MenuModal = {
  onClose: () => void;
  visible: boolean;
  resetGame: () => void;
  gameSpeed: number;
  onSpeedChange: (speed: number) => void;
};
const MenuModal = React.memo(
  ({ onClose, visible, resetGame, gameSpeed, onSpeedChange }: MenuModal) => {
    function intervalToText(interval: number) {
      switch (interval) {
        case 450:
          return "Slow";
        case 300:
          return "Medium";
        case 200:
          return "Fast";
        default:
          return "Medium";
      }
    }
    return (
      <Modal animationType={"slide"} transparent={true} visible={visible}>
        <View style={modalStyles.wrapper}>
          <View style={modalStyles.container}>
            <View style={modalStyles.headerContainer}>
              <Text style={modalStyles.header}>Settings</Text>
              <TouchableOpacity
                onPress={onClose}
                hitSlop={{ top: 5, right: 5, bottom: 5, left: 5 }}
                style={modalStyles.closeButton}
              >
                <Text style={modalStyles.closeButtonText}>X</Text>
              </TouchableOpacity>
            </View>
            <View style={modalStyles.speedContainer}>
              <Text style={modalStyles.subHeader}>Set snake speed</Text>

              <View style={modalStyles.speedButtonsContainer}>
                <SpeedButton
                  onPress={() => onSpeedChange(450)}
                  speed={"Slow"}
                />
                <SpeedButton
                  onPress={() => onSpeedChange(350)}
                  speed={"Medium"}
                />
                <SpeedButton
                  onPress={() => onSpeedChange(200)}
                  speed={"Fast"}
                />
              </View>
            </View>
            <Text style={modalStyles.label}>
              Current game speed: {intervalToText(gameSpeed)}
            </Text>
            <ResetButton resetGame={resetGame} message={"Reset Game"} />
          </View>
        </View>
      </Modal>
    );
  }
);

export default function HomeScreen() {
  const GRID = createGrid(
    GRID_SIZE_OPTIONS.medium - 2,
    GRID_SIZE_OPTIONS.medium,
    0
  );
  const [playerLocations, setPlayerLocations] = useState<number[][]>(() =>
    generatePlayerStart(GRID)
  );
  const [pickupLocation, setPickupLocation] = useState<number[]>(() =>
    generatePickup(GRID, playerLocations)
  );
  const [playerDirection, setPlayerDirection] = useState<string>("");
  const [showSettings, setShowSettings] = useState(false);
  const [gameSpeed, setGameSpeed] = useState(getInitialGameSpeed());
  const [tempGameSpeed, setTempGameSpeed] = useState(gameSpeed);
  const pendingSpeedRef = useRef(null);
  const inputQueue = useRef<string[]>([]);
  const isProcessingMove = useRef(false);
  const lastInputTime = useRef(Date.now());
  const [isGameOver, setIsGameOver] = useState(false);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const maxScore = GRID.length * GRID[0].length * 50;

  const invalidMoves = {
    up: "down",
    left: "right",
    right: "left",
    down: "up",
  };

  function resetGame() {
    setPlayerLocations(generatePlayerStart(GRID));
    setPickupLocation(generatePickup(GRID, playerLocations));
    setPlayerDirection("");
    setScore(0);
    setIsGameOver(false);
  }

  function checkForPickup(
    newLocations: number[][],
    pickupLocation: number[],
    previousLocations: number[][]
  ) {
    const playerPickupOverlap = newLocations.some((player) =>
      player.every((number, index) => number === pickupLocation[index])
    );
    if (!playerPickupOverlap) return;

    const previousLastPosition =
      previousLocations[previousLocations.length - 1];
    const newPlayerLocations = extendSnake(newLocations, previousLastPosition);

    setPickupLocation(generatePickup(GRID, newPlayerLocations));
    setScore(() => score + 50);
    setPlayerLocations(newPlayerLocations);
  }

  useEffect(() => {
    async function updateHighScore() {
      if (score > highScore) {
        commitHighScore("High_Score", score);
      }
    }
    updateHighScore();
  }, [highScore, score]);

  useEffect(() => {
    async function getHighScore() {
      async function getHighScoreFromMemory<T>(key: string): Promise<T | null> {
        if (Platform.OS === "web") {
          const item = localStorage.getItem(key);
          return item ? (JSON.parse(item) as T) : null;
        } else {
          let item = await SecureStore.getItemAsync(key);
          return item ? (JSON.parse(item) as T) : null;
        }
      }
      const storedHighScore = await getHighScoreFromMemory("High_Score");
      if (storedHighScore) {
        setHighScore(Number(storedHighScore));
      }
    }
    getHighScore();
  }, []);

  function handleDirectionChange(newDirection: string) {
    if (isGameOver) return;

    const now = Date.now();
    if (now - lastInputTime.current < 25) {
      return;
    }
    lastInputTime.current = now;

    const currentDirection = playerDirection || inputQueue.current[0];

    if (
      invalidMoves[newDirection as keyof typeof invalidMoves] ===
      currentDirection
    ) {
      return;
    }

    if (inputQueue.current.length > 2) {
      inputQueue.current = [];
    }
    inputQueue.current.push(newDirection);
  }

  useEffect(() => {
    if (isGameOver) return;

    let lastMoveTime = Date.now();

    const gameLoop = setInterval(() => {
      const currentTime = Date.now();
      if (currentTime - lastMoveTime < gameSpeed) {
        return;
      }

      if (isProcessingMove.current) return;
      isProcessingMove.current = true;

      try {
        if (inputQueue.current.length > 0) {
          const nextDirection = inputQueue.current[0];

          const boundaryOrSnakeImpact = boundaryOrSnakeCheck(
            playerLocations,
            nextDirection,
            GRID
          );

          if (boundaryOrSnakeImpact) {
            setHighScore(score > highScore ? score : highScore);
            setIsGameOver(true);
            return;
          }

          const newLocations = movePlayer(playerLocations, nextDirection);
          setPlayerDirection(nextDirection);
          setPlayerLocations(newLocations);
          checkForPickup(newLocations, pickupLocation, playerLocations);

          inputQueue.current.shift();
        } else if (playerDirection) {
          const boundaryOrSnakeImpact = boundaryOrSnakeCheck(
            playerLocations,
            playerDirection,
            GRID
          );

          if (boundaryOrSnakeImpact) {
            setHighScore(score > highScore ? score : highScore);
            setIsGameOver(true);
            return;
          }

          const newLocations = movePlayer(playerLocations, playerDirection);
          setPlayerLocations(newLocations);
          checkForPickup(newLocations, pickupLocation, playerLocations);
        }

        lastMoveTime = currentTime;
      } finally {
        isProcessingMove.current = false;
      }
    }, 50);

    return () => {
      clearInterval(gameLoop);
    };
  }, [
    playerLocations,
    pickupLocation,
    playerDirection,
    isGameOver,
    score,
    highScore,
  ]);

  function ArrowKeys() {
    const [activeButton, setActiveButton] = useState<string | null>(null);
    function handleButtonPress(direction: string) {
      let newDirection = "";
      switch (direction) {
        case "ArrowUp":
          newDirection = "up";
          break;
        case "ArrowRight":
          newDirection = "right";
          break;
        case "ArrowDown":
          newDirection = "down";
          break;
        case "ArrowLeft":
          newDirection = "left";
          break;
        default:
          return;
      }

      handleDirectionChange(newDirection);
    }

    return (
      <View style={arrowStyles.container}>
        <View style={arrowStyles.topRow}>
          <TouchableOpacity
            style={[
              arrowStyles.button,
              activeButton === "ArrowUp" && arrowStyles.activeButton,
            ]}
            onPressIn={() => {
              handleButtonPress("ArrowUp");
              setActiveButton("ArrowUp");
            }}
            onPressOut={() => setActiveButton(null)}
            activeOpacity={0.7}
            hitSlop={{ top: 10, right: 10, bottom: 10, left: 10 }}
          >
            <View style={arrowStyles.upArrow} />
          </TouchableOpacity>
        </View>
        <View style={arrowStyles.bottomRow}>
          <TouchableOpacity
            style={[
              arrowStyles.button,
              activeButton === "ArrowLeft" && arrowStyles.activeButton,
            ]}
            onPressIn={() => {
              handleButtonPress("ArrowLeft");
              setActiveButton("ArrowLeft");
            }}
            onPressOut={() => setActiveButton(null)}
            activeOpacity={0.7}
            hitSlop={{ top: 10, right: 10, bottom: 10, left: 10 }}
          >
            <View style={arrowStyles.leftArrow} />
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              arrowStyles.button,
              activeButton === "ArrowDown" && arrowStyles.activeButton,
            ]}
            onPressIn={() => {
              handleButtonPress("ArrowDown");
              setActiveButton("ArrowDown");
            }}
            onPressOut={() => setActiveButton(null)}
            activeOpacity={0.7}
            hitSlop={{ top: 10, right: 10, bottom: 10, left: 10 }}
          >
            <View style={arrowStyles.downArrow} />
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              arrowStyles.button,
              activeButton === "ArrowRight" && arrowStyles.activeButton,
            ]}
            onPressIn={() => {
              handleButtonPress("ArrowRight");
              setActiveButton("ArrowRight");
            }}
            onPressOut={() => setActiveButton(null)}
            activeOpacity={0.7}
            hitSlop={{ top: 10, right: 10, bottom: 10, left: 10 }}
          >
            <View style={arrowStyles.rightArrow} />
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  useEffect(() => {
    async function saveGameSpeed() {
      if (gameSpeed) {
        storeGameSpeed("Game_Speed", gameSpeed);
      }
    }
    saveGameSpeed();
  }, [gameSpeed]);

  useEffect(() => {
    async function loadGameSpeed() {
      if (Platform.OS !== "web") {
        const storedGameSpeed = await getGameSpeedFromMemory("Game_Speed");
        if (storedGameSpeed) {
          setGameSpeed(Number(storedGameSpeed));
        }
      }
    }
    if (Platform.OS !== "web") {
      loadGameSpeed();
    }
  }, []);

  const handleSpeedChange = useCallback((newSpeed: number) => {
    setTempGameSpeed(newSpeed);
  }, []);

  const onModalOpen = useCallback(() => {
    setTempGameSpeed(gameSpeed);
    setShowSettings(true);
  }, [gameSpeed]);
  const onModalClose = useCallback(() => {
    setGameSpeed(tempGameSpeed);
    setShowSettings(false);
  }, [tempGameSpeed]);

  return (
    <View style={styles.container}>
      <MenuModal
        onClose={onModalClose}
        visible={showSettings}
        resetGame={resetGame}
        gameSpeed={tempGameSpeed}
        onSpeedChange={handleSpeedChange}
      />
      <View style={styles.headerContainer}>
        <Text style={styles.header}>Score: {score}</Text>
        <TouchableOpacity
          style={styles.button}
          activeOpacity={0.7}
          onPress={onModalOpen}
        >
          <Text style={styles.buttonText}>⚙︎</Text>
        </TouchableOpacity>
      </View>
      <View style={styles.grid}>
        <DisplayGrid
          playerLocations={playerLocations}
          pickupLocation={pickupLocation}
          playerDirection={playerDirection}
          GRID={GRID}
        />
        {isGameOver && (
          <View style={styles.gameOverContainer}>
            <Text style={styles.gameOverText}>Game Over</Text>
            <ResetButton resetGame={resetGame} message={"Try again?"} />
          </View>
        )}
      </View>
      <ArrowKeys />
    </View>
  );
}
