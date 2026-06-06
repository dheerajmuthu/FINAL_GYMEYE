import React, { useRef, useEffect } from "react";
import PoseDetector from "../module/PoseDetector";

export default function LungeTracker({ onFeedbackChange, onRepCount }) {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);

  const rcount = useRef(0);
  const dir1 = useRef(0);

  const badFrames = useRef(0);
  const goodFrames = useRef(0);
  const currentMsg = useRef("");

  const prevRcount = useRef(0);
  const requiredFrames = 7;

  useEffect(() => {
    const pose = new PoseDetector();
    const ctx = canvasRef.current.getContext("2d");
    let stream = null;

    async function startCamera() {
      stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 640, height: 480 },
      });

      videoRef.current.srcObject = stream;
      videoRef.current.play();

      async function detect() {
        await pose.send(videoRef.current);

        ctx.drawImage(videoRef.current, 0, 0, 640, 480);
        pose.draw(ctx);

        const lm = pose.getLandmarks();

        if (lm) {
          // Use right knee as the front leg for lunge tracking
          const rightKnee = pose.calculateAngle(lm[24], lm[26], lm[28]);
          const leftKnee  = pose.calculateAngle(lm[23], lm[25], lm[27]);
          const torso     = pose.calculateAngle(lm[11], lm[23], lm[25]);

          if (rightKnee === null || leftKnee === null || torso === null) {
            ctx.fillStyle = "red";
            ctx.font = "20px Arial";
            ctx.fillText("BODY NOT FULLY DETECTED", 40, 60);
            requestAnimationFrame(detect);
            return;
          }

          // Map front knee bend to 0–100
          const minAngle = 70;
          const maxAngle = 170;
          const range = Math.max(0, Math.min(100,
            ((rightKnee - minAngle) * (0 - 100)) / (maxAngle - minAngle) + 100
          ));

          // Posture checks
          let newMsg = "";
          if (torso < 60 || torso > 120) {
            newMsg = "KEEP YOUR TORSO UPRIGHT!";
          } else if (rightKnee < 80) {
            newMsg = "DON'T LET KNEE PASS TOE!";
          } else if (rightKnee > 160 && leftKnee > 160) {
            newMsg = "LUNGE DEEPER!";
          }

          // Stability filter
          if (newMsg !== "") {
            badFrames.current++;
            goodFrames.current = 0;
            if (badFrames.current >= requiredFrames) {
              currentMsg.current = newMsg;
              if (onFeedbackChange) onFeedbackChange(newMsg);
            }
          } else {
            goodFrames.current++;
            badFrames.current = 0;
            if (goodFrames.current >= requiredFrames) {
              currentMsg.current = "";
              if (onFeedbackChange) onFeedbackChange("");
            }
          }

          // Rep counting — down when knee bent ~90°, up when straight
          if (range >= 90 && currentMsg.current === "") {
            if (dir1.current === 0) {
              rcount.current += 0.5;
              dir1.current = 1;
            }
          }
          if (range <= 15 && currentMsg.current === "") {
            if (dir1.current === 1) {
              rcount.current += 0.5;
              dir1.current = 0;
              if (Math.floor(rcount.current) > Math.floor(prevRcount.current)) {
                if (onRepCount) onRepCount(1);
                prevRcount.current = Math.floor(rcount.current);
              }
            }
          }
        }

        // Display
        ctx.fillStyle = "lime";
        ctx.font = "22px Arial";
        ctx.fillText(`Lunges: ${Math.floor(rcount.current)}`, 40, 120);

        if (currentMsg.current !== "") {
          ctx.fillStyle = "red";
          ctx.fillText(currentMsg.current, 40, 60);
        }

        requestAnimationFrame(detect);
      }

      detect();
    }

    startCamera();

    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  return (
    <div style={{ textAlign: "center", width: "100%", height: "100%" }}>
      <video ref={videoRef} style={{ display: "none" }} />
      <canvas ref={canvasRef} width="640" height="480" style={{ width: "100%", height: "100%", objectFit: "contain" }} />
    </div>
  );
}
