import React from 'react';
import { RouterProvider } from 'react-router-dom';

// routing
import router from 'routes';

// project imports
import NavigationScroll from 'layout/NavigationScroll';
import ThemeCustomization from 'shared/theme';
import GlobalNotification from 'components/GlobalNotification';

// ==============================|| APP ||============================== //

export default function App() {
  return (
    <ThemeCustomization>
      <NavigationScroll>
        <>
          <RouterProvider router={router} />
          <GlobalNotification />
        </>
      </NavigationScroll>
    </ThemeCustomization>
  );
}
