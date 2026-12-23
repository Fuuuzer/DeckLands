import { createRoot } from "react-dom/client";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useRef, useState } from "react";
import { Group } from "three";

type Point = [number, number, number];
const brown = "#623922",
  cream = "#fff1be",
  gold = "#ffbb19",
  green = "#568822";
function Piece({
  p,
  s,
  c,
  r = 0,
  round = false,
}: {
  p: Point;
  s: Point;
  c: string;
  r?: number;
  round?: boolean;
}) {
  return (
    <mesh position={p} rotation-z={r} scale={s} castShadow receiveShadow>
      {round ? <sphereGeometry args={[0.5, 8, 6]} /> : <boxGeometry />}
      <meshToonMaterial color={c} />
    </mesh>
  );
}
function Unit({ kind }: { kind: number }) {
  const ref = useRef<Group>(null);
  useFrame(({ clock }) => {
    ref.current!.scale.y = 1 + 0.045 * Math.sin(clock.elapsedTime * 3 + kind);
  });
  return (
    <group ref={ref}>
      <Piece
        p={[0, 0.55, 0]}
        s={kind === 1 ? [0.85, 1.05, 0.8] : [1, 0.82, 0.75]}
        c={kind === 1 ? gold : "#94ba35"}
        round
      />
      {[-1, 1].map((i) => (
        <group key={i}>
          <Piece
            p={[i * 0.22, 0.11, 0]}
            s={[0.33, 0.23, 0.43]}
            c={brown}
            round
          />
          <Piece
            p={[i * 0.15, 0.62, 0.37]}
            s={[0.09, 0.16, 0.07]}
            c="#231511"
            round
          />
          <Piece
            p={[i * 0.42, 0.4, 0]}
            s={[0.24, 0.5, 0.28]}
            c={green}
            r={i * 0.6}
            round
          />
          {kind === 1 ? (
            <Piece
              p={[i * 0.12, 0.46, 0.4]}
              s={[0.32, 0.13, 0.14]}
              c={brown}
              r={-i * 0.3}
              round
            />
          ) : (
            <Piece
              p={[i * 0.12, 0.97, 0]}
              s={[0.42, 0.16, 0.16]}
              c={gold}
              r={i * 0.55}
              round
            />
          )}
        </group>
      ))}
      {kind === 1 ? (
        <>
          <Piece p={[0, 0.94, 0]} s={[0.96, 0.55, 0.92]} c="#416124" round />
          <Piece p={[0, 0.84, 0.14]} s={[1, 0.09, 0.88]} c={green} />
        </>
      ) : (
        <>
          <Piece p={[0, 0.33, 0]} s={[1, 0.08, 0.79]} c={cream} />
          <Piece
            p={[0.57, 0.55, 0.08]}
            s={[0.06, 0.98, 0.06]}
            c={brown}
            r={-0.2}
          />
          <Piece p={[0.67, 1, 0.08]} s={[0.28, 0.38, 0.12]} c="#c5d6dd" round />
        </>
      )}
    </group>
  );
}
function Farm({ corn }: { corn: boolean }) {
  return (
    <group>
      <Piece
        p={[0, 0.38, 0]}
        s={[1.24, 0.76, 1]}
        c={corn ? "#cf4524" : "#eeaa55"}
      />
      <Piece p={[0, 0.29, 0.51]} s={[0.5, 0.58, 0.04]} c={brown} />
      {[-1, 1].map((i) => (
        <group key={i}>
          <Piece
            p={[i * 0.36, 0.94, 0]}
            s={[0.94, 0.13, 1.24]}
            c={corn ? "#394852" : "#ffbf32"}
            r={-i * 0.58}
          />
          <Piece
            p={[0, 0.31, 0.55]}
            s={[0.055, 0.66, 0.04]}
            c={cream}
            r={i * 0.67}
          />
        </group>
      ))}
    </group>
  );
}
function Camera() {
  const { camera, size } = useThree();
  useFrame(() => {
    const d = Math.max(1, (1.43 * size.height) / size.width);
    camera.position.set(0, 10 * d, 10 * d);
    camera.lookAt(0, 0, 0.36);
  });
  return null;
}
const initial = [0, 2, 1, 0, 0, 1, 2, 0];
function App() {
  const [units, set] = useState(initial),
    [tool, choose] = useState(1),
    [hover, over] = useState(-1);
  return (
    <>
      <Canvas shadows camera={{ fov: 42 }} dpr={[1, 1.5]}>
        <Camera />
        <hemisphereLight intensity={1.65} groundColor="#c7946d" />
        <directionalLight
          castShadow
          position={[-5, 9, 4]}
          intensity={2.3}
          shadow-mapSize={[2048, 2048]}
          shadow-camera-left={-9}
          shadow-camera-right={9}
          shadow-camera-top={9}
          shadow-camera-bottom={-9}
          shadow-normalBias={0.025}
        />
        <Piece p={[0, -0.55, 0]} s={[60, 0.4, 60]} c="#22644f" />
        <Piece p={[0, -0.19, 0]} s={[12.35, 0.34, 8.35]} c={brown} />
        {units.map((u, i) => {
          const corn = [2, 3, 4, 5].includes(i);
          return (
            <group
              key={i}
              position={[((i % 4) - 1.5) * 3, 0, i < 4 ? -2 : 2]}
              onPointerOver={() => over(i)}
              onPointerOut={() => over(-1)}
              onClick={(e) => {
                e.stopPropagation();
                set(units.map((v, j) => (j === i ? tool : v)));
              }}
            >
              <Piece
                p={[0, 0, 0]}
                s={[2.975, 0.12, 3.975]}
                c={hover === i ? "#ffe585" : corn ? "#d69d37" : "#93bb43"}
              />
              <group position-y={0.06} rotation-y={i < 4 ? Math.PI : 0}>
                {u > 0 && <Unit kind={u} />}
                {i % 3 === 0 && (
                  <group position={[0, 0, 1.27]}>
                    <Farm corn={corn} />
                  </group>
                )}
                {Array.from({ length: 12 }, (_, j) => (
                  <group
                    key={j}
                    position={[
                      (j % 2 ? 1 : -1) * (1 + 0.22 * Math.sin(j * 7 + i)),
                      0,
                      Math.floor(j / 2) * 0.63 - 1.56,
                    ]}
                    scale={0.7 + 0.22 * Math.cos(j + i)}
                  >
                    <Piece p={[0, 0.24, 0]} s={[0.08, 0.48, 0.08]} c={green} />
                    <Piece
                      p={[0, 0.48, 0]}
                      s={corn ? [0.19, 0.39, 0.19] : [0.3, 0.16, 0.3]}
                      c={corn ? gold : cream}
                      round
                    />
                    {[-1, 1].map((k) => (
                      <Piece
                        key={k}
                        p={[k * 0.1, 0.23, 0]}
                        s={[0.13, 0.42, 0.13]}
                        r={-k * 0.68}
                        c={green}
                        round
                      />
                    ))}
                  </group>
                ))}
              </group>
            </group>
          );
        })}
      </Canvas>
      <header>
        <b>DeckLands</b>
        <small>MESA LIVRE · 0.0.1</small>
      </header>
      <output>
        {tool
          ? "Escolhe um terreno para invocar"
          : "Escolhe a criatura para retirar"}
      </output>
      <footer>
        {["🌽 Milho", "🫔 Pamonha", "Retirar", "↺ Reiniciar"].map((name, i) => (
          <button
            key={name}
            aria-pressed={i !== 3 && tool === (i + 1) % 3}
            onClick={() =>
              i === 3 ? set(initial) : choose(i === 2 ? 0 : i + 1)
            }
          >
            {name}
          </button>
        ))}
      </footer>
    </>
  );
}
createRoot(document.querySelector("main")!).render(<App />);
