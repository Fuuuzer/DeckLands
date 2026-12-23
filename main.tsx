import { createRoot } from "react-dom/client";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useRef, useState } from "react";
import { Group, ShaderMaterial, DoubleSide } from "three";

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
function Unit({ id }: { id: number }) {
  const kind = id % 2 ? 1 : 2;
  const ref = useRef<Group>(null);
  useFrame(({ clock }) => {
    ref.current!.scale.y = 1 + 0.045 * Math.sin(clock.elapsedTime * 3 + kind);
  });
  return (
    <group ref={ref}>
      {id === 3 && (
        <>
          <Piece p={[0, 1.26, 0]} s={[0.18, 0.6, 0.5]} c="#ef453f" round />
          <Piece
            p={[-0.6, 0.49, 0.21]}
            s={[0.66, 0.72, 0.15]}
            c="#fb733d"
            round
          />
        </>
      )}
      {id === 4 && (
        <>
          {[-1, 0, 1].map((x) => (
            <Piece
              key={x}
              p={[x * 0.21, 1.15, 0]}
              s={[0.31, 0.47, 0.45]}
              c={cream}
              round
            />
          ))}
          <Piece p={[0, 0.92, 0]} s={[0.65, 0.27, 0.6]} c={cream} />
        </>
      )}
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
const cards = ["", "Soldado", "Pamonhinha", "Capitão", "Chef"];
const fields = [0, 0, 1, 1, 1, 1, 0, 0];
const initial = [0, 4, 3, 0, 0, 0, 0, 0];
const tones = ["#56ffdc", "#ffc851"];
const coords = (i: number): Point => [((i % 4) - 1.5) * 3, 0, i < 4 ? -2 : 2];
function Camera() {
  const { camera, size } = useThree();
  useFrame(() => {
    const d = Math.max(1, (1.8 * size.height) / size.width);
    camera.position.set(0, 18 * d, 16 * d);
    camera.lookAt(0, 0, 1.16);
  });
  return null;
}
const frag = `
varying vec2 v;
uniform float t,corn,lit;
void main(){
vec2 p=v*vec2(3.,4.);
vec2 e=min(p,vec2(3.,4.)-p);
float edge=min(e.x,e.y);
vec2 g=abs(fract(p*3.)-.5);
float grid=smoothstep(.46,.5,max(g.x,g.y));
float beam=exp(-12.*abs(fract(p.y*.25-t*.14)-.5));
vec3 hue=mix(vec3(.18,1.,.84),vec3(1.,.68,.15),corn);
vec3 base=mix(vec3(.035,.24,.24),vec3(.30,.16,.055),corn);
float power=.04*grid+.021*sin(140.*p.y+t*2.)+.11*beam+.23*lit;
power+=exp(-edge*9.)*.18+step(edge,.013)*.63;
power+=step(max(e.x,e.y),.18)*step(edge,.033)*.45;
gl_FragColor=vec4(base+hue*power,1.);
}`;
function Field({ i, lit }: { i: number; lit: boolean }) {
  const ref = useRef<ShaderMaterial>(null);
  useFrame(({ clock }) => {
    ref.current!.uniforms.t.value = clock.elapsedTime;
    ref.current!.uniforms.lit.value = +lit;
  });
  return (
    <mesh rotation-x={-Math.PI / 2}>
      <planeGeometry args={[3, 4]} />
      <shaderMaterial
        ref={ref}
        uniforms={{
          t: { value: 0 },
          corn: { value: fields[i] },
          lit: { value: +lit },
        }}
        vertexShader="varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}"
        fragmentShader={frag}
      />
    </mesh>
  );
}
function Projection({ id }: { id: number }) {
  const ref = useRef<Group>(null);
  const c = tones[id % 2];
  useFrame((_, dt) => {
    ref.current!.scale.y = Math.min(1, ref.current!.scale.y + dt * 3);
  });
  return (
    <group ref={ref} scale={[1, 0.01, 1]}>
      <mesh position-y={0.01} rotation-x={-Math.PI / 2}>
        <ringGeometry args={[0.77, 0.82, 48]} />
        <meshBasicMaterial color={c} />
      </mesh>
      <mesh position-y={0.02} rotation-x={-Math.PI / 2}>
        <ringGeometry args={[0.91, 0.93, 48]} />
        <meshBasicMaterial color={c} />
      </mesh>
      <mesh position-y={0.77}>
        <cylinderGeometry args={[1, 0.78, 1.52, 32, 1, true]} />
        <meshBasicMaterial
          color={c}
          transparent
          opacity={0.065}
          depthWrite={false}
          side={DoubleSide}
        />
      </mesh>
      <group scale={1.14} rotation-x={-0.28} rotation-y={-0.32}>
        <Unit id={id} />
      </group>
    </group>
  );
}
function App() {
  const [units, set] = useState(initial),
    [tool, choose] = useState(1),
    [hover, over] = useState(-1);
  const [msg, say] = useState("");
  function reason(i: number) {
    if (i < 4) return "Esse lado pertence ao rival.";
    if (!tool) return units[i] ? "" : "Terreno vazio.";
    if (units[i]) return "Retira a criatura antes de trocar.";
    return fields[i] === tool % 2
      ? ""
      : "Escolhe um terreno de " + (tool % 2 ? "Milharal." : "Pamonha.");
  }
  function play(i: number) {
    const error = reason(i);
    if (error) {
      say(error);
      return;
    }
    set(units.map((v, j) => (i === j ? tool : v)));
    say(tool ? cards[tool] + " em campo!" : "Criatura retirada.");
  }
  return (
    <>
      <Canvas camera={{ fov: 22 }} dpr={[1, 1.5]}>
        <Camera />
        <hemisphereLight intensity={1.55} groundColor="#8a727b" />
        <directionalLight position={[-5, 9, 5]} intensity={2.1} />
        <group scale={[1.18, 1, 1.04]}>
          <Piece p={[0, -0.24, 0]} s={[12.24, 0.36, 8.24]} c="#173749" />
          <Piece p={[0, -0.29, 0]} s={[12.29, 0.05, 8.29]} c="#54dcff" />
          {units.map((u, i) => (
            <group
              key={i}
              position={coords(i)}
              onPointerOver={(e) => {
                e.stopPropagation();
                over(i);
              }}
              onPointerOut={() => over(-1)}
              onClick={(e) => {
                e.stopPropagation();
                play(i);
              }}
            >
              <Field i={i} lit={hover === i && !reason(i)} />
              {u > 0 && <Projection key={u} id={u} />}
              {!reason(i) && (
                <mesh rotation-x={-Math.PI / 2} position-y={0.02}>
                  <ringGeometry args={[0.91, 0.94, 48]} />
                  <meshBasicMaterial color={tones[fields[i]]} />
                </mesh>
              )}
              {!reason(i) &&
                !!tool &&
                [0, 1].map((k) => (
                  <Piece
                    key={k}
                    p={[0, 0.03, 0]}
                    s={k ? [0.38, 0.03, 0.05] : [0.05, 0.03, 0.38]}
                    c={cream}
                  />
                ))}
              {(i % 4) % 3 === 0 && (
                <group
                  scale={0.76}
                  position={[
                    i % 4 === 0 ? -0.77 : 0.77,
                    0,
                    i < 4 ? -1.33 : 1.33,
                  ]}
                >
                  <Farm corn={!!fields[i]} />
                </group>
              )}
              {Array.from({ length: 14 }, (_, j) => {
                const x =
                    (j % 2 ? 1 : -1) * (1.12 + 0.13 * Math.sin(j * 7 + i)),
                  z = Math.floor(j / 2) * 0.52 - 1.54;
                if (
                  Math.abs(coords(i)[0] + x) > 5 &&
                  Math.abs(coords(i)[2] + z) > 2.8
                )
                  return null;
                return (
                  <group
                    key={j}
                    position={[x, 0, z]}
                    scale={0.62 + 0.22 * Math.cos(j + i)}
                  >
                    <Piece
                      p={[0, 0.24, 0]}
                      s={[0.07, 0.48, 0.07]}
                      c={tones[fields[i]]}
                    />
                    <Piece
                      p={[0, 0.48, 0]}
                      s={fields[i] ? [0.19, 0.39, 0.19] : [0.3, 0.16, 0.3]}
                      c={fields[i] ? gold : cream}
                      round
                    />
                    {[-1, 1].map((k) => (
                      <Piece
                        key={k}
                        p={[k * 0.1, 0.23, 0]}
                        s={[0.13, 0.42, 0.13]}
                        r={-k * 0.68}
                        c={fields[i] ? "#d99229" : "#19c5aa"}
                        round
                      />
                    ))}
                  </group>
                );
              })}
            </group>
          ))}
        </group>
      </Canvas>
      <header>
        <b>DeckLands</b>
        <small>RIVAL</small>
        <button
          onClick={() => {
            set(initial);
            choose(1);
            say("Mesa reiniciada.");
          }}
        >
          ↻ Reiniciar
        </button>
      </header>
      <footer>
        <output>
          {msg || "Seleciona uma carta e clica em um + no teu lado"}
        </output>
        <nav>
          {[1, 3, 2, 4, 0].map((k) => (
            <button
              key={k}
              aria-pressed={tool === k}
              style={{ color: k ? tones[k % 2] : "#dae4ee" }}
              onClick={() => {
                choose(k);
                say(
                  k
                    ? "Invoca em um + do " +
                        (k % 2 ? "Milharal" : "Reino da Pamonha")
                    : "Seleciona uma criatura tua",
                );
              }}
            >
              <small>{k ? (k % 2 ? "MILHARAL" : "PAMONHA") : "AÇÃO"}</small>
              {cards[k] || "Retirar"}
            </button>
          ))}
        </nav>
      </footer>
    </>
  );
}
createRoot(document.querySelector("main")!).render(<App />);
