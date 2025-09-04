import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { useEffect } from "react";

const colorMap = {
  U: "white",
  D: "yellow",
  F: "green",
  B: "blue",
  R: "red",
  L: "orange",
};

// Explicitly align stickers with Kociemba indexing
function getFaceIndex(face, x, y, z) {
  switch (face) {
    case "U": // 0–8
      return {
        "-1,1": 0, "0,1": 1, "1,1": 2,
        "-1,0": 3, "0,0": 4, "1,0": 5,
        "-1,-1": 6, "0,-1": 7, "1,-1": 8,
      }[`${x},${z}`];

    case "R": // 9–17
      return {
        "-1,1": 9, "0,1": 10, "1,1": 11,
        "-1,0": 12, "0,0": 13, "1,0": 14,
        "-1,-1": 15, "0,-1": 16, "1,-1": 17,
      }[`${z},${y}`];

    case "F": // 18–26
      return {
        "-1,1": 18, "0,1": 19, "1,1": 20,
        "-1,0": 21, "0,0": 22, "1,0": 23,
        "-1,-1": 24, "0,-1": 25, "1,-1": 26,
      }[`${x},${y}`];

    case "D": // 27–35
      return {
        "-1,1": 27, "0,1": 28, "1,1": 29,
        "-1,0": 30, "0,0": 31, "1,0": 32,
        "-1,-1": 33, "0,-1": 34, "1,-1": 35,
      }[`${x},${z}`];

    case "L": // 36–44
      return {
        "-1,1": 36, "0,1": 37, "1,1": 38,
        "-1,0": 39, "0,0": 40, "1,0": 41,
        "-1,-1": 42, "0,-1": 43, "1,-1": 44,
      }[`${-z},${y}`];

    case "B": // 45–53
      return {
        "-1,1": 45, "0,1": 46, "1,1": 47,
        "-1,0": 48, "0,0": 49, "1,0": 50,
        "-1,-1": 51, "0,-1": 52, "1,-1": 53,
      }[`${-x},${y}`];

    default:
      return null;
  }
}

export default function Cube({ cubeState, setCubeState, selectedColor }) {
  const { scene, camera, gl } = useThree();

  useEffect(() => {
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();

    function onClick(event) {
      const rect = gl.domElement.getBoundingClientRect();
      mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(mouse, camera);
      const intersects = raycaster.intersectObjects(scene.children, true);

      if (intersects.length > 0) {
        const obj = intersects[0].object;
        if (obj.userData && obj.userData.index !== undefined) {
          const idx = obj.userData.index;
          const newState =
            cubeState.substring(0, idx) +
            selectedColor +
            cubeState.substring(idx + 1);

          setCubeState(newState);
        }
      }
    }

    gl.domElement.addEventListener("click", onClick);
    return () => gl.domElement.removeEventListener("click", onClick);
  }, [scene, camera, gl, cubeState, setCubeState, selectedColor]);

  const cubies = [];
  for (let x = -1; x <= 1; x++) {
    for (let y = -1; y <= 1; y++) {
      for (let z = -1; z <= 1; z++) {
        if (x === 0 && y === 0 && z === 0) continue;
        cubies.push([x, y, z]);
      }
    }
  }

  const faces = ["U", "D", "F", "B", "R", "L"];
  const directions = {
    U: [0, 0.5, 0],
    D: [0, -0.5, 0],
    F: [0, 0, 0.5],
    B: [0, 0, -0.5],
    R: [0.5, 0, 0],
    L: [-0.5, 0, 0],
  };

  return (
    <group>
      {cubies.map(([x, y, z], i) => (
        <group key={i} position={[x, y, z]}>
          {faces.map((face) => {
            let visible = false;
            if (face === "U" && y === 1) visible = true;
            if (face === "D" && y === -1) visible = true;
            if (face === "F" && z === 1) visible = true;
            if (face === "B" && z === -1) visible = true;
            if (face === "R" && x === 1) visible = true;
            if (face === "L" && x === -1) visible = true;

            if (!visible) return null;

            const idx = getFaceIndex(face, x, y, z);
            if (idx === null) return null;

            const sticker = cubeState[idx];
            return (
              <mesh
                key={face}
                position={directions[face]}
                rotation={
                  face === "U"
                    ? [-Math.PI / 2, 0, 0]
                    : face === "D"
                    ? [Math.PI / 2, 0, 0]
                    : face === "F"
                    ? [0, 0, 0]
                    : face === "B"
                    ? [0, Math.PI, 0]
                    : face === "R"
                    ? [0, Math.PI / 2, 0]
                    : [0, -Math.PI / 2, 0]
                }
                userData={{ index: idx }}
              >
                <planeGeometry args={[0.9, 0.9]} />
                <meshBasicMaterial color={colorMap[sticker]} />
              </mesh>
            );
          })}
        </group>
      ))}
    </group>
  );
}
