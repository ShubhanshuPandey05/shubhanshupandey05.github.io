import { TbHome, TbTools, TbClipboardText, TbPlant2, TbMail, TbWalk, TbFlower, TbSwimming, TbTruck, TbSailboat, TbCloud, TbMountain, TbBell, TbBeach, TbFeather, TbBottle, TbCloudRain, TbEye, TbMap2, TbMessageCircle, TbPaw, TbBike, TbAirBalloon, TbSteeringWheel, TbMoped, TbTractor, TbSpeedboat } from 'react-icons/tb';

// One line icon per task, in the same hand.
const ICONS = {
    home: TbHome,
    workshops: TbTools,
    board: TbClipboardText,
    skills: TbPlant2,
    post: TbMail,
    meadow: TbWalk,
    sakura: TbFlower,
    swim: TbSwimming,
    drive: TbTruck,
    boat: TbSailboat,
    fly: TbCloud,
    summit: TbMountain,
    bell: TbBell,
    island: TbBeach,
    cranes: TbFeather,
    drink: TbBottle,
    rain: TbCloudRain,
    firstperson: TbEye,
    teleport: TbMap2,
    villagers: TbMessageCircle,
    pets: TbPaw,
    rides: TbSteeringWheel,
    cycle: TbBike,
    balloon: TbAirBalloon,
};

// A swan boat, drawn in the same line style as the Tabler icons.
const SwanIcon = (props) => (
    <svg viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
        <path d="M3 14h13a5 5 0 0 0 4-2" />
        <path d="M3 14c0 3 3 5 7 5h3c4 0 7-3 7-7" />
        <path d="M16 14c-2-3-1-6 0-8a2 2 0 0 1 4 1l-2 1" />
        <path d="M2 21c2 0 2-1 4-1s2 1 4 1 2-1 4-1 2 1 4 1 2-1 4-1" />
    </svg>
);

// One icon for each kind of vehicle, for the map.
const RIDES = { truck: TbTruck, tractor: TbTractor, bicycle: TbBike, moped: TbMoped, boat: TbSpeedboat, swan: SwanIcon, balloon: TbAirBalloon };

export const RideIcon = ({ kind }) => {
    const I = RIDES[kind] || TbSteeringWheel;
    return <I aria-hidden="true" />;
};

export const TaskIcon = ({ id }) => {
    const I = ICONS[id] || TbFeather;
    return <I aria-hidden="true" />;
};

// Icons for tasks that other parts of the game add (village life: fishing, the garden, ...).
export const addTaskIcons = (more) => Object.assign(ICONS, more);
