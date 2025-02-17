import { useState, useEffect, useRef } from "react";
import {
  TouchableOpacity,
  Dimensions,
  Image,
  StyleSheet,
  Text,
  View,
} from "react-native";
import Snake_Head_V1 from "@/assets/images/Snake_Head_V1.png";

const GRID_SIZE_OPTIONS = {
  small: 8,
  medium: 10,
  large: 16,
};
const CELL_SIZE = 22;

function createGrid(rows: number, cols: number, value: number) {
  return Array.from({ length: rows }, () =>
    Array.from({ length: cols }, () => value)
  );
}

type SnakeHead = {
  playerLocations: number[][];
  playerDirection: string;
};

function SnakeHead({ playerLocations, playerDirection }: SnakeHead) {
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
        snakeHeadStyles.container,
        {
          transform: [{ rotate: getRotation() }],
        },
      ]}
    >
      <Image src={Snake_Head_V1} alt="Head of the player's snake character" />
    </View>
  );
}

const snakeHeadStyles = StyleSheet.create({
  container: {
    width: "100%",
    height: "100%",
    justifyContent: "center",
    alignItems: "center",
  },
});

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
        <View
          key={`${rowIndex}-${colIndex}`}
          style={[gridStyles.cell, gridStyles.snakeHead]}
        >
          <SnakeHead
            playerLocations={playerLocations}
            playerDirection={playerDirection}
          />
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
        <View
          key={`${rowIndex}-${colIndex}`}
          style={[gridStyles.cell, gridStyles.pickup]}
        >
          <Text style={gridStyles.pickupText}>P</Text>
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

  // useEffect(() => {
  //   function getHighScore<T>(key: string): T | null {
  //     const item = localStorage.getItem(key);
  //     return item ? (JSON.parse(item) as T) : null;
  //   }
  //   const storedHighScore = getHighScore("High Score");
  //   if (storedHighScore) {
  //     setHighScore(Number(storedHighScore));
  //   }
  // }, []);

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
      if (currentTime - lastMoveTime < 350) {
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

  return (
    <View style={styles.container}>
      <View style={styles.headerContainer}>
        <Text style={styles.header}>Snek</Text>
        <Text style={styles.header}>Score: </Text>
      </View>
      <View style={styles.grid}>
        <DisplayGrid
          playerLocations={playerLocations}
          pickupLocation={pickupLocation}
          playerDirection={playerDirection}
          GRID={GRID}
        />
        {isGameOver && <Text style={styles.gameOverText}>Game Over</Text>}
      </View>
      <ArrowKeys />
    </View>
  );
}

const arrowStyles = StyleSheet.create({
  container: {
    alignSelf: "center",
    width: (Dimensions.get("screen").width / 2) * 1.5,
    marginTop: "auto",
    marginBottom: "10%",
  },
  button: {
    backgroundColor: "rgba(30, 189, 50, 0.9)",
    flex: 1,
    maxWidth: "33%",
    alignItems: "center",
    justifyContent: "center",
    padding: 25,
    margin: 4,
    borderWidth: 1.25,
    borderRadius: 8,
    borderColor: "#000000",
    transform: [{ scale: 1 }],
  },
  activeButton: {
    backgroundColor: "rgba(30, 189, 50, 0.8)",
    transform: [{ scale: 1.1 }],
  },
  upArrow: {
    borderWidth: 1,
    backgroundColor: "#000000",
    padding: 10,
    borderTopLeftRadius: "50%",
    borderTopRightRadius: "50%",
  },
  rightArrow: {
    borderWidth: 1,
    backgroundColor: "#000000",
    padding: 10,
    borderTopRightRadius: "50%",
    borderBottomRightRadius: "50%",
  },
  downArrow: {
    borderWidth: 1,
    backgroundColor: "#000000",
    padding: 10,
    borderBottomRightRadius: "50%",
    borderBottomLeftRadius: "50%",
  },
  leftArrow: {
    borderWidth: 1,
    backgroundColor: "#000000",
    padding: 10,
    borderTopLeftRadius: "50%",
    borderBottomLeftRadius: "50%",
  },
  topRow: {
    flexDirection: "row",
    justifyContent: "center",
  },
  bottomRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
});

const gridStyles = StyleSheet.create({
  wrapper: {
    width: "100%",
    alignItems: "center",
  },
  container: {
    borderWidth: 2,
    borderColor: "#fcd34d",
    backgroundColor: "#bae6fd",
  },
  row: {
    flexDirection: "row",
  },
  cell: {
    width: CELL_SIZE,
    height: CELL_SIZE,
    padding: 4,
  },
  snakeBody: {
    backgroundColor: "#22c55e",
    borderRadius: 6,
  },
  snakeHead: {
    backgroundColor: "#22aa5e",
    borderRadius: 10,
  },
  pickup: {
    backgroundColor: "#db2777",
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
  },
  pickupText: {
    color: "white",
  },
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: "15%",
    maxHeight: Dimensions.get("window").height,
  },
  headerContainer: {
    justifyContent: "space-between",
    flexDirection: "row",
  },
  header: {
    fontSize: 42,
    fontWeight: "bold",
    textAlign: "center",
  },
  gameOverText: {
    fontSize: 42,
    fontWeight: "bold",
    textAlign: "center",
    color: "red",
  },
  grid: {
    display: "flex",
    marginTop: 50,
  },
});
