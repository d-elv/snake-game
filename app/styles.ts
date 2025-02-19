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
  buttonResetContainer: {
    marginTop: "auto",
    marginBottom: "5%",
    width: "80%",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderColor: "rgb(134, 12, 12)",
    backgroundColor: "rgb(227, 67, 67)",
    borderRadius: 20,
    paddingTop: 4,
    paddingBottom: 4,
  },
  resetText: {
    fontSize: 24,
    color: "white",
    textAlignVertical: "center",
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

export const modalStyles = StyleSheet.create({
  wrapperOn: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: "center",
    alignItems: "center",
    zIndex: 1,
    transform: [{ translateY: 0 }],
    transitionDuration: "0.3s",
    transitionTimingFunction: "ease-in-out",
  },
  wrapperOff: {
    position: "absolute",
    transform: [{ translateY: Dimensions.get("window").height * 2 }],
    transitionTimingFunction: "ease-in-out",
    transitionDuration: "0.3s",
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: "center",
    alignItems: "center",
    zIndex: 1,
  },
  container: {
    position: "relative",
    alignItems: "center",
    width: "80%",
    height: "50%",
    maxWidth: Dimensions.get("window").width,
    backgroundColor: "rgba(19, 67, 18, 0.9)",
    boxShadow: "5px 5px 10px 3px rgba(0, 0, 0, 0.5)",
    borderRadius: 40,
    borderWidth: 0,
  },
  headerContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    width: "100%",
    paddingHorizontal: 20,
    marginTop: 10,
    position: "relative",
  },
  header: {
    fontSize: 32,
    color: "white",
    flex: 1,
    textAlign: "center",
  },
  closeButton: {
    padding: 10,
    position: "absolute",
    right: 10,
  },
  closeButtonText: {
    color: "white",
    fontSize: 24,
    fontFamily: "sans-serif",
  },
  subHeader: {
    fontSize: 24,
    color: "rgb(233, 233, 233)",
    marginTop: 10,
  },
  speedButtonContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
  },
  speedContainer: {
    alignItems: "center",
    marginTop: "auto",
    width: "80%",
  },
  buttonContainer: {
    width: "55%",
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
    marginTop: 10,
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
