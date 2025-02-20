import { useState, useEffect, useRef } from "react";
import {
  TouchableOpacity,
  Image,
  StyleSheet,
  Text,
  View,
  Platform,
  StyleProp,
  ViewStyle,
  Animated,
  Dimensions,
  Easing,
} from "react-native";
import Snake_Head_V2 from "@/assets/images/Snake_Head_V2.svg";
import PickupAppleRedV1 from "@/assets/images/Pickup_Apple_Red_V1.svg";
import * as SecureStore from "expo-secure-store";
import { arrowStyles, gridStyles, modalStyles, styles } from "./styles";

const GRID_SIZE_OPTIONS = {
  small: 8,
  medium: 10,
  large: 16,
};

function createGrid(rows: number, cols: number, value: number) {
  return Array.from({ length: rows }, () =>
    Array.from({ length: cols }, () => value)
  );
}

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
        gridStyles.snakeHead,
        {
          transform: [{ rotate: getRotation() }],
        },
      ]}
    >
      <Snake_Head_V2 width={25} height={25} />
      {/* <Image
        // source={Snake_Head_V2}
        style={{
          width: 25,
          height: 25,
          justifyContent: "center",
          alignItems: "center",
        }}
      /> */}
    </View>
  );
}

function Pickup() {
  return (
    <View>
      <PickupAppleRedV1 width={25} height={25} />
      {/* <Image
        source={"../assets/images/Pickup_Apple_Red_V1.svg"}
        style={{
          width: 25,
          height: 25,
          justifyContent: "center",
          alignItems: "center",
        }}
      /> */}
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
        <View key={`${rowIndex}-${colIndex}`} style={gridStyles.cell}>
          <SnakeHead playerDirection={playerDirection} />
        </View>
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
        <View key={`${rowIndex}-${colIndex}`} style={gridStyles.cell}>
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

function getRandomInt(min: number, max: number) {
  return Math.floor(Math.random() * (max - min) + min);
}

function generatePlayerStart(GRID: number[][]): number[][] {
  const head = [
    getRandomInt(2, GRID.length - 1),
    getRandomInt(2, GRID.length - 1),
  ];
  const middle = [head[0], head[1] - 1];
  const tail = [middle[0], middle[1] - 1];
  return [head, middle, tail];
}

function generatePickup(
  GRID: number[][],
  playerLocations: number[][]
): number[] {
  function createPickup(attempts = 0): number[] {
    if (attempts > 10) {
      throw new Error("Conflicting pickups generated over 10 times");
    }

    const newPickup = [
      getRandomInt(0, GRID.length - 1),
      getRandomInt(0, GRID[0].length - 1),
    ];

    const hasConflict = playerLocations.filter((player) =>
      player.every((number, index) => number === newPickup[index])
    );
    return hasConflict.length ? createPickup(attempts + 1) : newPickup;
  }
  return createPickup();
}

function extendSnake(
  playerLocations: number[][],
  previousLastSegment: number[]
) {
  const playerCopy = [...playerLocations];
  playerCopy.push(previousLastSegment);
  return playerCopy;
}

function getInitialGameSpeed() {
  if (Platform.OS === "web") {
    const storedSpeed = localStorage.getItem("Game_Speed");
    return storedSpeed ? Number(JSON.parse(storedSpeed)) : 350;
  }
  return 350;
}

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
  const inputQueue = useRef<string[]>([]);
  const isProcessingMove = useRef(false);
  const lastInputTime = useRef(Date.now());
  const [isGameOver, setIsGameOver] = useState(false);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const maxScore = GRID.length * GRID[0].length * 50;
  const [gameSpeed, setGameSpeed] = useState(getInitialGameSpeed);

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

  function movePlayer(previousLocation: number[][], instruction: string) {
    let locationCopy: number[][] = [...previousLocation];
    let snakeLength: number = locationCopy.length;

    function rotateSnakeArray(locationCopy: number[][]) {
      let row = snakeLength - 1;

      while (row > 0) {
        const previousSegment = locationCopy[row - 1].slice();
        locationCopy[row] = previousSegment;
        row--;
      }
      switch (instruction) {
        case "up":
          locationCopy[0][0] = locationCopy[0][0] - 1;
          break;
        case "right":
          locationCopy[0][1] = locationCopy[0][1] + 1;
          break;
        case "down":
          locationCopy[0][0] = locationCopy[0][0] + 1;
          break;
        case "left":
          locationCopy[0][1] = locationCopy[0][1] - 1;
          break;
      }
    }
    rotateSnakeArray(locationCopy);
    return locationCopy;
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

  function boundaryOrSnakeCheck(
    playerLocation: number[][],
    playerDirection: string
  ): boolean {
    const snakeOverlap = playerLocation.filter(
      (segment) =>
        segment[0] === playerLocation[0][0] &&
        segment[1] === playerLocation[0][1]
    );

    if (snakeOverlap.length > 1) {
      // Snake crossed over itself - game over
      return true;
    }
    switch (playerDirection) {
      case "up":
        if (playerLocation[0][0] - 1 === -1) {
          return true;
        }
        break;
      case "right":
        if (playerLocation[0][1] + 1 === GRID[0].length) {
          return true;
        }
        break;
      case "down":
        if (playerLocation[0][0] + 1 === GRID.length) {
          return true;
        }
        break;
      case "left":
        if (playerLocation[0][1] - 1 === -1) {
          return true;
        }
        break;
    }
    return false;
  }

  useEffect(() => {
    async function commitHighScore<T>(key: string, value: T): Promise<void> {
      if (Platform.OS === "web") {
        localStorage.setItem(key, JSON.stringify(value));
      } else {
        await SecureStore.setItemAsync(key, JSON.stringify(value));
      }
    }
    if (score > highScore) {
      commitHighScore("High_Score", score);
    }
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
            nextDirection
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
            playerDirection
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

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      const invalidMoves = {
        up: "down",
        right: "left",
        down: "up",
        left: "right",
      };

      let newDirection = "";
      switch (event.key) {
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

      // Disallows moving in the opposite direction
      if (
        invalidMoves[newDirection as keyof typeof invalidMoves] ===
        playerDirection
      ) {
        return;
      }

      // if (!playerDirection) {
      //   setPlayerDirection(newDirection);
      // } else {
      //   nextDirection.current = newDirection;
      // }
    }

    // window.addEventListener("keydown", handleKeyDown);
    // return () => {
    //   window.removeEventListener("keydown", handleKeyDown);
    // };
  }, [playerDirection]);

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

  type SpeedButton = {
    onPress: () => void;
    speed: string;
  };
  function SpeedButton({ onPress, speed }: SpeedButton) {
    return (
      <TouchableOpacity onPress={onPress} style={modalStyles.buttonContainer}>
        <Text style={modalStyles.buttonText}>{speed}</Text>
      </TouchableOpacity>
    );
  }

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

  useEffect(() => {
    async function storeGameSpeed<T>(key: string, value: T): Promise<void> {
      if (Platform.OS === "web") {
        localStorage.setItem(key, JSON.stringify(value));
      } else {
        await SecureStore.setItemAsync(key, JSON.stringify(value));
      }
    }
    if (gameSpeed) {
      storeGameSpeed("Game_Speed", gameSpeed);
    }
  }, [gameSpeed]);

  useEffect(() => {
    async function getGameSpeed() {
      async function getGameSpeedFromMemory<T>(key: string): Promise<T | null> {
        if (Platform.OS === "web") {
          const item = localStorage.getItem(key);
          return item ? (JSON.parse(item) as T) : null;
        }
        return null;
      }
      const storedGameSpeed = await getGameSpeedFromMemory("Game_Speed");
      if (storedGameSpeed && Platform.OS !== "web") {
        setGameSpeed(Number(storedGameSpeed));
      }
    }
    if (Platform.OS !== "web") {
      getGameSpeed();
    }
  }, []);

  const moveAnimation = useRef(
    new Animated.Value(Dimensions.get("window").height)
  ).current;

  const moveIn = () => {
    Animated.timing(moveAnimation, {
      toValue: 0,
      duration: 300,
      useNativeDriver: true,
      easing: Easing.ease,
    }).start();
  };

  const moveOut = () => {
    Animated.timing(moveAnimation, {
      toValue: Dimensions.get("window").height,
      duration: 300,
      useNativeDriver: true,
      easing: Easing.ease,
    }).start();
  };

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

  function MenuModal({
    wrapperStyle,
    moveOut,
  }: {
    wrapperStyle: StyleProp<ViewStyle>;
    moveOut: () => void;
  }) {
    return (
      <View style={wrapperStyle}>
        <Animated.View
          style={[
            modalStyles.container,
            {
              transform: [{ translateY: moveAnimation }],
            },
          ]}
        >
          <View style={modalStyles.headerContainer}>
            <Text style={modalStyles.header}>Settings</Text>
            <TouchableOpacity
              onPress={() => {
                moveOut();
                setTimeout(() => {
                  setShowSettings(false), 300;
                });
              }}
              hitSlop={{ top: 5, right: 5, bottom: 5, left: 5 }}
              style={modalStyles.closeButton}
            >
              <Text style={modalStyles.closeButtonText}>X</Text>
            </TouchableOpacity>
          </View>
          <View style={modalStyles.speedContainer}>
            <Text style={modalStyles.subHeader}>Set snake speed</Text>
            <View style={modalStyles.speedButtonContainer}>
              <SpeedButton onPress={() => setGameSpeed(450)} speed={"Slow"} />
              <SpeedButton onPress={() => setGameSpeed(300)} speed={"Medium"} />
              <SpeedButton onPress={() => setGameSpeed(200)} speed={"Fast"} />
            </View>
            <Text style={modalStyles.label}>
              Current game speed: {intervalToText(gameSpeed)}
            </Text>
          </View>
          <ResetButton resetGame={resetGame} message={"Reset Game"} />
        </Animated.View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <MenuModal
        wrapperStyle={
          showSettings ? modalStyles.wrapperOn : modalStyles.wrapperOff
        }
        moveOut={moveOut}
      />
      <View style={styles.headerContainer}>
        <Text style={styles.header}>Score: {score}</Text>
        <TouchableOpacity
          style={styles.button}
          activeOpacity={0.7}
          onPress={() => {
            moveIn();
            setShowSettings(!showSettings);
          }}
        >
          <Text style={styles.buttonText}>⚙︎</Text>
        </TouchableOpacity>
      </View>
      <Text style={styles.header}>High Score: {highScore}</Text>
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
