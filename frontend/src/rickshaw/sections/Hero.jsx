import { Block, Pop, Stop } from '../ui';
import { reducedMotion } from '../lib';
import { stage } from '../stage';
import { useStore } from '../store';

/*
 * Home. His name is out there in letters taller than a house, so the words up here only
 * have to say who is driving and where this goes.
 */
const Hero = ({ profile }) => {
    const world = useStore((s) => s.world);
    return (
        <Stop id="home" anchor="top" kind="hero" aria-label="Introduction">
            <h1 className="rk-sr">
                {profile.name}, software engineer in {profile.location}
            </h1>
            <p className="rk-hero__line">
                <Pop>Hop in, I’ll drive.</Pop>
            </p>
            <div className="rk-hero__side">
                <p className="rk-lede">
                    I’m {profile.firstName}, a software engineer in {profile.location}. I build web apps, mobile apps, APIs and voice AI agents, and every
                    big thing you’ll pass on this little planet is something I’ve shipped.
                </p>
                <div className="rk-row">
                    <Block tone="red" onClick={() => stage.goTo('about')}>
                        Start the ride
                    </Block>
                    {world !== 'flat' && !reducedMotion() && (
                        <Block tone="paper" onClick={() => stage.drive(true)} disabled={world !== 'ready'}>
                            Drive it yourself
                        </Block>
                    )}
                </div>
            </div>
        </Stop>
    );
};

export default Hero;
