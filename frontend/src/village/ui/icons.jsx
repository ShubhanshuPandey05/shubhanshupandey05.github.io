import { TbHome, TbTools, TbClipboardText, TbPlant2, TbMail, TbWalk, TbFlower, TbSwimming, TbTruck, TbSailboat, TbCloud, TbMountain, TbBell, TbBeach, TbFeather, TbBottle, TbCloudRain, TbEye, TbMap2, TbMessageCircle, TbPaw, TbFish, TbFishHook, TbSparkles, TbCarrot, TbAxe, TbPick, TbMushroom, TbHammer, TbBuildingCottage, TbToolsKitchen2, TbCoins, TbClipboardCheck, TbArmchair, TbMusic } from 'react-icons/tb';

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
    lifefish: TbFishHook,
    lifefishkinds: TbFish,
    lifekoi: TbSparkles,
    lifegrow: TbCarrot,
    lifewood: TbAxe,
    lifestone: TbPick,
    lifeforage: TbMushroom,
    lifebuild: TbHammer,
    lifecabin: TbBuildingCottage,
    lifecook: TbToolsKitchen2,
    lifesell: TbCoins,
    liferequest: TbClipboardCheck,
    lifesit: TbArmchair,
    lifedance: TbMusic,
};

export const TaskIcon = ({ id }) => {
    const I = ICONS[id] || TbFeather;
    return <I aria-hidden="true" />;
};
