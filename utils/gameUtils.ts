import getRandomInt from "@/utils/getRandomInt";
import { Platform } from "react-native";
import * as SecureStore from "expo-secure-store";

export function createGrid(rows: number, cols: number, value: number) {
  return Array.from({ length: rows }, () =>
    Array.from({ length: cols }, () => value)
  );
}

export function generatePlayerStart(GRID: number[][]): number[][] {
  const head = [
    getRandomInt(2, GRID.length - 1),
    getRandomInt(2, GRID.length - 1),
  ];
  const middle = [head[0], head[1] - 1];
  const tail = [middle[0], middle[1] - 1];
  return [head, middle, tail];
}

export function generatePickup(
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

export function extendSnake(
  playerLocations: number[][],
  previousLastSegment: number[]
) {
  const playerCopy = [...playerLocations];
  playerCopy.push(previousLastSegment);
  return playerCopy;
}

export function movePlayer(previousLocation: number[][], instruction: string) {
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

export function boundaryOrSnakeCheck(
  playerLocation: number[][],
  playerDirection: string,
  GRID: number[][]
): boolean {
  const snakeOverlap = playerLocation.filter(
    (segment) =>
      segment[0] === playerLocation[0][0] && segment[1] === playerLocation[0][1]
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

export function getInitialGameSpeed() {
  if (Platform.OS === "web") {
    const storedSpeed = localStorage.getItem("Game_Speed");
    return storedSpeed ? Number(JSON.parse(storedSpeed)) : 350;
  }
  return 350;
}

export async function storeGameSpeed<T>(key: string, value: T): Promise<void> {
  if (Platform.OS === "web") {
    localStorage.setItem(key, JSON.stringify(value));
  } else {
    await SecureStore.setItemAsync(key, JSON.stringify(value));
  }
}

export async function getGameSpeedFromMemory<T>(
  key: string
): Promise<T | null> {
  if (Platform.OS === "web") {
    const item = localStorage.getItem(key);
    return item ? (JSON.parse(item) as T) : null;
  } else {
    let item = await SecureStore.getItemAsync(key);
    return item ? (JSON.parse(item) as T) : null;
  }
}

export async function commitHighScore<T>(key: string, value: T): Promise<void> {
  if (Platform.OS === "web") {
    localStorage.setItem(key, JSON.stringify(value));
  } else {
    await SecureStore.setItemAsync(key, JSON.stringify(value));
  }
}

export async function getHighScoreFromMemory<T>(
  key: string
): Promise<T | null> {
  if (Platform.OS === "web") {
    const item = localStorage.getItem(key);
    return item ? (JSON.parse(item) as T) : null;
  } else {
    let item = await SecureStore.getItemAsync(key);
    return item ? (JSON.parse(item) as T) : null;
  }
}
