import { TbHome, TbTools, TbClipboardText, TbPlant2, TbMail, TbWalk, TbFlower, TbSwimming, TbTruck, TbSailboat, TbCloud, TbMountain, TbBell, TbBeach, TbFeather, TbBottle, TbCloudRain, TbEye, TbMap2, TbMessageCircle, TbPaw } from 'react-icons/tb';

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
};

export const TaskIcon = ({ id }) => {
    const I = ICONS[id] || TbFeather;
    return <I aria-hidden="true" />;
};

// Icons for tasks that other parts of the game add (village life: fishing, the garden, ...).
export const addTaskIcons = (more) => Object.assign(ICONS, more);
