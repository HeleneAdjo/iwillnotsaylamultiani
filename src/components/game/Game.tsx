import { useGame } from "@/game/useGame";
import { DebugPanel } from "./DebugPanel";
import {
  AmbushPassedScreen,
  ArrivalScreen,
  ChaseScreen,
  DanceResultScreen,
  DanceScreen,
  FinalPhoneScreen,
  ParkResultScreen,
  ParkScreen,
  PhoneScreen,
  PickScreen,
  ReturnScreen,
  VerdictScreen,
  type ScreenProps,
} from "./screens";
import { Screen } from "./ui";

function Stage(props: ScreenProps) {
  switch (props.state.stage) {
    case "phone":
      return <PhoneScreen {...props} />;
    case "arrival":
    case "ambush":
      return <ArrivalScreen {...props} />;
    case "ambushPassed":
      return <AmbushPassedScreen />;
    case "chase":
      return <ChaseScreen {...props} />;
    case "park":
      return <ParkScreen {...props} />;
    case "parkResult":
      return <ParkResultScreen {...props} />;
    case "pick":
      return <PickScreen {...props} />;
    case "dance":
      return <DanceScreen {...props} />;
    case "verdict":
      return <VerdictScreen {...props} />;
    case "danceResult":
      return <DanceResultScreen {...props} />;
    case "finalPhone":
      return <FinalPhoneScreen {...props} />;
    case "return":
      return <ReturnScreen {...props} />;
  }
}

export function Game({ debug }: { debug: boolean }) {
  const { state, now, dispatch } = useGame();
  if (!state) return <Screen />;
  return (
    <>
      {/* key remounts per stage so entry animations and local state restart */}
      <Stage key={`${state.stage}-${state.stageAt}`} state={state} now={now} dispatch={dispatch} />
      {debug && <DebugPanel state={state} dispatch={dispatch} />}
    </>
  );
}
