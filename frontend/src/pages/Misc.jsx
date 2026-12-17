import { Link } from 'react-router-dom';

const Notice = ({ title, text }) => (
  <div className="grid min-h-[60vh] place-items-center px-4 text-center">
    <div>
      <h1 className="text-xl font-semibold text-slate-900">{title}</h1>
      <p className="mt-2 text-sm text-slate-600">{text}</p>
      <Link to="/" className="btn-primary mt-5">Back to overview</Link>
    </div>
  </div>
);
export const NotFound = () => <Notice title="Page not found" text="The page you’re looking for doesn’t exist or has moved." />;
export const Unauthorized = () => <Notice title="You don’t have access to this page" text="Your role doesn’t include this area. Use the menu to go to a page you can open." />;
