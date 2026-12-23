
import React, {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";

import {
  router,
  useFocusEffect,
} from "expo-router";

import AsyncStorage from "@react-native-async-storage/async-storage";
import { TourProvider, useTour } from "guideway";
import type { TourController } from "guideway";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { APP_TOURS, TOUR_ORDER, TOUR_ROUTES } from "./tourConfig";
import type { TourSection } from "./tourConfig";
import { TourTooltip } from "./TourTooltip";

import {
  TourFlowContext,
  useTourFlow,
  type TourFlowContextType,
} from "./TourFlowContext";

const TOUR_COMPLETED_KEY = "isuna_tour_completed_v1";


function TourBridge({
  children,
  controllerRef,
}: {
  children: ReactNode;
  controllerRef: React.MutableRefObject<TourController | null>;
}) {
  const controller = useTour();

  controllerRef.current = controller;

  return <>{children}</>;
}

export function AppTourProvider({
  children,
}: {
  children: ReactNode;
}) {
  const controllerRef = useRef<TourController | null>(null);

  const insets = useSafeAreaInsets();

  const [storageLoaded, setStorageLoaded] = useState(false);
  const [tourCompleted, setTourCompleted] = useState(false);
  const [readyVersion, setReadyVersion] = useState(0);

  const focusedSectionRef = useRef<TourSection | null>(null);

  const pendingSectionRef = useRef<{
    section: TourSection;
    fromIndex: number;
  } | null>(null);

  const startedRef = useRef(false);

  useEffect(() => {
    let active = true;

    const loadTourStatus = async () => {
      try {
        await AsyncStorage.removeItem(TOUR_COMPLETED_KEY);

    const completed = null;

        if (active) {
          setTourCompleted(completed === "true");
        }
      } catch (error) {
        console.error("Unable to load tour status:", error);
      } finally {
        if (active) {
          setStorageLoaded(true);
        }
      }
    };

    void loadTourStatus();

    return () => {
      active = false;
    };
  }, []);

  const completeTour = useCallback(async () => {
    controllerRef.current?.stop();

    pendingSectionRef.current = null;
    startedRef.current = false;

    setTourCompleted(true);

    try {
      await AsyncStorage.setItem(TOUR_COMPLETED_KEY, "true");
    } catch (error) {
      console.error("Unable to save tour completion:", error);
    }
  }, []);

  const startSection = useCallback(
    (section: TourSection, fromIndex = 0) => {
      const controller = controllerRef.current;

      if (!controller) {
        return;
      }

      pendingSectionRef.current = {
        section,
        fromIndex,
      };

      if (focusedSectionRef.current === section) {
        pendingSectionRef.current = null;
        startedRef.current = true;

        controller.start(section, { fromIndex });
        return;
      }

      router.navigate(TOUR_ROUTES[section] as never);
    },
    [],
  );

  const markReady = useCallback(
    (section: TourSection) => {
      focusedSectionRef.current = section;

      const pending = pendingSectionRef.current;

      if (pending && pending.section === section) {
        pendingSectionRef.current = null;
        startedRef.current = true;

        controllerRef.current?.start(section, {
          fromIndex: pending.fromIndex,
        });
      }

      setReadyVersion((version) => version + 1);
    },
    [],
  );

  // Start the introductory tour once the Home screen is ready.
  useEffect(() => {
    if (
      !storageLoaded ||
      tourCompleted ||
      startedRef.current ||
      focusedSectionRef.current !== "home"
    ) {
      return;
    }

    startedRef.current = true;

    controllerRef.current?.start("home");
  }, [storageLoaded, tourCompleted, readyVersion]);

  const next = useCallback(
    (isLast: boolean) => {
      if (!isLast) {
        controllerRef.current?.next();
        return;
      }

      const current = controllerRef.current?.activeTourId as
        | TourSection
        | null
        | undefined;

      if (!current) {
        return;
      }

      const currentIndex = TOUR_ORDER.indexOf(current);

      if (currentIndex === -1) {
        return;
      }

      const nextSection = TOUR_ORDER[currentIndex + 1];

      if (nextSection) {
        startSection(nextSection);
      } else {
        void completeTour();
      }
    },
    [completeTour, startSection],
  );

  const back = useCallback(
    (isFirst: boolean) => {
      if (!isFirst) {
        controllerRef.current?.back();
        return;
      }

      const current = controllerRef.current?.activeTourId as
        | TourSection
        | null
        | undefined;

      if (!current) {
        return;
      }

      const currentIndex = TOUR_ORDER.indexOf(current);

      if (currentIndex <= 0) {
        return;
      }

      const previousSection = TOUR_ORDER[currentIndex - 1];

      const previousTour = APP_TOURS.find(
        (tour) => tour.id === previousSection,
      );

      if (previousTour) {
        startSection(
          previousSection,
          previousTour.steps.length - 1,
        );
      }
    },
    [startSection],
  );

  const skip = useCallback(() => {
    void completeTour();
  }, [completeTour]);

  const replay = useCallback(() => {
    setTourCompleted(false);
    startedRef.current = false;

    void AsyncStorage.removeItem(TOUR_COMPLETED_KEY).catch((error) => {
      console.error("Unable to reset tour status:", error);
    });

    startSection("home");
  }, [startSection]);

  const contextValue: TourFlowContextType = {
    next,
    back,
    skip,
    replay,
    markReady,
  };

  return (
    <TourFlowContext.Provider value={contextValue}>
      <TourProvider
        tours={APP_TOURS}
        tooltipComponent={TourTooltip}
        overlayTapBehavior="none"
        allowTargetInteraction={false}
        insets={{...insets, bottom: insets.bottom +82,}}
        colorScheme="auto"
      >
        <TourBridge controllerRef={controllerRef}>
          {children}
        </TourBridge>
      </TourProvider>
    </TourFlowContext.Provider>
  );
}


// Call this from each tab screen.
// It announces that the screen is focused and its targets can be measured.
export function useTourSectionReady(
  section: TourSection,
  enabled = true,
) {
  const { markReady } = useTourFlow();

  useFocusEffect(
    useCallback(() => {
      if (enabled) {
        markReady(section);
      }
    }, [enabled, markReady, section]),
  );
}
