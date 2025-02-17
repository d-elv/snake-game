import { useState, useEffect, useRef } from "react";
import {
  Alert,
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
  playerLocation: number[][];
  playerDirection: string;
};

function SnakeHead({ playerLocation, playerDirection }: SnakeHead) {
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
            playerLocation={playerLocations}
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

function ArrowKeys() {
  return (
    <View style={arrowStyles.container}>
      <View style={arrowStyles.topRow}>
        <TouchableOpacity
          style={arrowStyles.button}
          onPress={() => Alert.alert("Up button pressed")}
        >
          <View style={arrowStyles.upArrow} />
        </TouchableOpacity>
      </View>
      <View style={arrowStyles.bottomRow}>
        <TouchableOpacity
          style={arrowStyles.button}
          onPress={() => Alert.alert("Left button pressed")}
        >
          <View style={arrowStyles.leftArrow} />
        </TouchableOpacity>
        <TouchableOpacity
          style={arrowStyles.button}
          onPress={() => Alert.alert("Down button pressed")}
        >
          <View style={arrowStyles.downArrow} />
        </TouchableOpacity>
        <TouchableOpacity
          style={arrowStyles.button}
          onPress={() => Alert.alert("Right button pressed")}
        >
          <View style={arrowStyles.rightArrow} />
        </TouchableOpacity>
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
  playerLocation: number[][]
): number[] {
  function createPickup(attempts = 0): number[] {
    if (attempts > 10) {
      throw new Error("Conflicting pickups generated over 10 times");
    }
    const pickups: number[] = [];

    while (pickups.length < 1) {
      const newPickup = [
        getRandomInt(0, GRID.length - 1),
        getRandomInt(0, GRID[0].length - 1),
      ];

      pickups.push(newPickup);
    }
    const hasConflict = playerLocation.filter((player) =>
      pickups.some((pickup) =>
        player.every((number, index) => number === pickup[index])
      )
    );
    return hasConflict.length ? createPickup(attempts + 1) : pickups;
  }
  return createPickup();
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
  const [isGameOver, setIsGameOver] = useState(false);
  const nextDirection = useRef("");
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const maxScore = GRID.length * GRID[0].length * 50;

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
    backgroundColor: "rgba(30, 189, 50, 0.8)",
    flex: 1,
    maxWidth: "33%",
    alignItems: "center",
    padding: 20,
    margin: 2,
    borderWidth: 1.25,
    borderRadius: 4,
    borderColor: "#000000",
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
    // maxWidth: Dimensions.get("window").width,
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
  grid: {
    display: "flex",
    marginTop: 50,
  },
});
