
import { FC } from 'react';
import { Link } from 'react-router-dom';
import { SidebarTrigger } from './ui/sidebar';
import { UserMenu } from './auth/UserMenu';
import { WorkspaceSelector } from './WorkspaceSelector';

const Header: FC = () => {
  return (
    <header className="border-b border-gold/20">
      <div className="container flex items-center justify-between py-4">
        <div className="flex items-center gap-2">
          <SidebarTrigger className="md:flex hidden" />
          <Link to="/" className="flex items-center gap-2">
            <div className="h-10 w-10 rounded-full bg-gradient-to-br from-gold-light via-gold to-gold-dark flex items-center justify-center">
              <span className="font-serif text-xl text-white font-bold">GV</span>
            </div>
            <h1 className="text-xl md:text-2xl font-serif font-semibold">
              <span className="text-navy-dark">Gem</span>
              <span className="text-gold">Vault</span>
            </h1>
          </Link>
        </div>
        
        <div className="flex items-center gap-3">
          <WorkspaceSelector />
          <UserMenu />
        </div>
      </div>
    </header>
  );
};

export default Header;
