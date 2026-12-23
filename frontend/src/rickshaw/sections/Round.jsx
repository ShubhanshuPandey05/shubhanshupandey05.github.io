import { Block, Pop, Stop } from '../ui';
import { reducedMotion } from '../lib';
import { stage } from '../stage';
import { useStore } from '../store';

/* The end of the ride is the whole planet, seen from outside, and the way back to the start. */
const Round = ({ profile }) => {
    const world = useStore((s) => s.world);
    const canDrive = world === 'ready' && !reducedMotion();
    return (
        <Stop id="end" anchor="end" kind="end" as="footer">
            <p className="rk-title">
                <Pop>That’s the whole planet</Pop>
            </p>
            <p className="rk-lede">
                It’s small, but I know every corner of it. {canDrive ? 'Go round once more, or take the wheel and find the diamond at the top.' : 'Shall we go round once more?'}
            </p>
            <div className="rk-row">
                <Block tone="red" onClick={() => stage.again()}>
                    Go round again
                </Block>
                {canDrive && (
                    <Block tone="paper" onClick={() => stage.drive(true)}>
                        Drive it yourself
                    </Block>
                )}
            </div>
            <p className="rk-colophon" data-skip="6">
                © {new Date().getFullYear()} {profile.name}. <span data-skip="1">Every toy here is made in code; no 3D models were downloaded.</span>
            </p>
        </Stop>
    );
};

export default Round;
