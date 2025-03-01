import { arrowStyles } from "@/app/styles";
import { useState } from "react";
import { TouchableOpacity, View } from "react-native";

export function ArrowKeys({
  handleDirectionChange,
  playerDirection,
}: {
  handleDirectionChange: (direction: string) => void;
  playerDirection: string;
}) {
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
            playerDirection === "up" && arrowStyles.activeDirection,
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
            playerDirection === "left" && arrowStyles.activeDirection,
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
            playerDirection === "down" && arrowStyles.activeDirection,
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
            playerDirection === "right" && arrowStyles.activeDirection,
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
