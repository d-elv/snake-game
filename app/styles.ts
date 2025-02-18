import { Dimensions, StyleSheet } from "react-native";

const CELL_SIZE = 25;

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: "10%",
    maxHeight: Dimensions.get("window").height,
    maxWidth: Dimensions.get("window").width,
  },
  headerContainer: {
    justifyContent: "space-between",
    alignItems: "center",
    flexDirection: "row",
  },
  header: {
    fontSize: 42,
    fontWeight: "bold",
    textAlign: "center",
  },
  button: {
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 0,
    borderRadius: 16,
  },
  buttonText: {
    color: "rgb(66, 66, 66)",
    fontSize: 64,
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

export const modalStyles = StyleSheet.create({
  container: {
    flex: 1,
    zIndex: 2,
    position: "absolute",
    top: "25%",
    alignItems: "center",
    width: "100%",
    maxWidth: Dimensions.get("window").width,
    height: "100%",
    backgroundColor: "rgba(62, 62, 63, 0.9)",
  },
  header: {
    fontSize: 32,
    color: "white",
    marginTop: 10,
  },
  subHeader: {
    fontSize: 24,
    color: "rgb(233, 233, 233)",
    marginTop: 10,
  },
  modal: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
  },
  buttonContainer: {
    width: "75%",
    height: 40,
    margin: 4,
    marginTop: 12,
    borderRadius: 20,
    borderWidth: 0,
    backgroundColor: "rgb(30, 133, 189)",
    justifyContent: "center",
    alignItems: "center",
  },
  buttonText: {
    fontSize: 18,
    color: "white",
  },
  label: {
    fontSize: 18,
    fontStyle: "italic",
    color: "white",
  },
});

export const arrowStyles = StyleSheet.create({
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

export const gridStyles = StyleSheet.create({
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
