import { WorldMap } from "./map";
import { ConnectXButton } from "../ConnectXButton";

export default function MapDemo() {
  return (
    <section aria-label="Global Network" className="bg-white overflow-x-clip">
      <div className="mx-auto w-full max-w-[1120px] px-6 py-20 sm:px-10 sm:py-28">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-balance text-[clamp(1.65rem,4.2vw,2.4rem)] font-bold leading-[1.1] tracking-[-0.02em] text-[#22396F]">
            Global Network
          </p>
          <p className="mx-auto mt-4 max-w-2xl text-[15px] leading-[1.7] text-[#A8AABC] sm:text-[16px]">
            Founders everywhere. Audiences everywhere. One network connecting them.
          </p>
        </div>
        <div className="mx-auto mt-10 w-full min-w-0 max-w-[820px] sm:mt-14">
          <WorldMap
            lineColor="#00C6C1"
            dots={[
              {
                start: { lat: 64.2008, lng: -149.4937, label: "Fairbanks" },
                end: { lat: 34.0522, lng: -118.2437, label: "Los Angeles" },
              },
              {
                start: { lat: 64.2008, lng: -149.4937, label: "Fairbanks" },
                end: { lat: -15.7975, lng: -47.8919, label: "Brasília" },
              },
              {
                start: { lat: -15.7975, lng: -47.8919, label: "Brasília" },
                end: { lat: 38.7223, lng: -9.1393, label: "Lisbon" },
              },
              {
                start: { lat: 51.5074, lng: -0.1278, label: "London" },
                end: { lat: 28.6139, lng: 77.209, label: "New Delhi" },
              },
              {
                start: { lat: 28.6139, lng: 77.209, label: "New Delhi" },
                end: { lat: 43.1332, lng: 131.9113, label: "Vladivostok" },
              },
              {
                start: { lat: 28.6139, lng: 77.209, label: "New Delhi" },
                end: { lat: -1.2921, lng: 36.8219, label: "Nairobi" },
              },
            ]}
          />
        </div>
        <div className="map-cta mt-10 flex w-full justify-center sm:mt-12">
          <ConnectXButton />
        </div>
      </div>
    </section>
  );
}
