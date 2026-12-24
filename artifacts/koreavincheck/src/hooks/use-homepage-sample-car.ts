import { useLayoutEffect, useState } from "react";
import {
  DEFAULT_HOMEPAGE_SAMPLE_CAR,
  resolveHomepageSample,
  type HomepageSampleCar,
} from "@/lib/homepage-sample-car";

/** Starts on the default sample car, then swaps to a different car after hydration. */
export function useHomepageSampleCar(): { car: HomepageSampleCar; reportNo: string } {
  const [sample, setSample] = useState({
    car: DEFAULT_HOMEPAGE_SAMPLE_CAR,
    reportNo: "KVC-250418-7731",
  });

  useLayoutEffect(() => {
    setSample(resolveHomepageSample());
  }, []);

  return sample;
}
