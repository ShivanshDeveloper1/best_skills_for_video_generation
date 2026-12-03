import React from "react";
import { Composition } from "remotion";
import { MainComposition } from "./Composition";
import { AVYTVReelMaster } from "./components/AVYTVReelMaster";
import { Phase01Opening } from "./components/Phase01Opening";
import { Phase02AppointmentBooking } from "./components/Phase02AppointmentBooking";
import { Phase03ClosingCTA } from "./components/Phase03ClosingCTA";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      {/* AVY TV 9:16 Vertical Reel Composition (27.93s @ 30fps = 838 frames) */}
      <Composition
        id="AVYTVReel"
        component={AVYTVReelMaster}
        durationInFrames={838}
        fps={30}
        width={1080}
        height={1920}
      />

      {/* MainVideo alias mapped to AVYTVReelMaster */}
      <Composition
        id="MainVideo"
        component={MainComposition}
        durationInFrames={838}
        fps={30}
        width={1080}
        height={1920}
      />

      {/* Preserved Legacy Compositions */}
      <Composition
        id="Phase01Opening"
        component={Phase01Opening}
        durationInFrames={405}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="Phase02AppointmentBooking"
        component={Phase02AppointmentBooking}
        durationInFrames={599}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="Phase03ClosingCTA"
        component={Phase03ClosingCTA}
        durationInFrames={176}
        fps={30}
        width={1920}
        height={1080}
      />
    </>
  );
};
