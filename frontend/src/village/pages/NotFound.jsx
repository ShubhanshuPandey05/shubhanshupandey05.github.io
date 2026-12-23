import Page from './Page';
import { useTitle } from '../lib';

const NotFound = () => {
    useTitle('Lost');
    return (
        <Page>
            <p className="vl-hand">off the map</p>
            <h1 className="vl-h2">This path goes nowhere</h1>
            <p className="vl-lede">The page you were after isn’t here. The valley, the work and the résumé are one press away.</p>
        </Page>
    );
};

export default NotFound;
