/* eslint-disable @typescript-eslint/no-explicit-any */
import React from 'react';

// material-ui
import Card, { CardProps } from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CardHeader from '@mui/material/CardHeader';
import Divider from '@mui/material/Divider';
import Typography from '@mui/material/Typography';
import { SxProps } from '@mui/material';

// constant
const headerStyle = {
  '& .MuiCardHeader-action': { mr: 0 }
};

interface MainCardProps extends Omit<CardProps, 'content' | 'title'> {
  border?: boolean;
  boxShadow?: boolean;
  content?: boolean;
  contentClass?: string;
  contentSX?: SxProps;
  headerSX?: SxProps;
  darkTitle?: boolean;
  secondary?: React.ReactNode;
  shadow?: string;
  title?: React.ReactNode | string;
}

const MainCard = React.forwardRef<HTMLDivElement, MainCardProps>(
  (
    {
      border = false,
      boxShadow,
      children,
      content = true,
      contentClass = '',
      contentSX = {},
      headerSX = {},
      darkTitle,
      secondary,
      shadow,
      sx = {},
      title,
      ...others
    },
    ref
  ) => {
    return (
      <Card
        ref={ref}
        {...others}
        sx={
          [
            {
              border: border ? '1px solid' : 'none',
              borderColor: 'divider',
              boxShadow: 'none'
            },
            ...(Array.isArray(sx) ? sx : [sx])
          ] as any
        }
      >
        {/* card header and action */}
        {!darkTitle && title && <CardHeader sx={{ ...headerStyle, ...headerSX }} title={title} action={secondary} />}
        {darkTitle && title && (
          <CardHeader sx={{ ...headerStyle, ...headerSX }} title={<Typography variant="h3">{title}</Typography>} action={secondary} />
        )}

        {/* content & header divider */}
        {title && <Divider />}

        {/* card content */}
        {content && (
          <CardContent sx={contentSX} className={contentClass}>
            {children}
          </CardContent>
        )}
        {!content && children}
      </Card>
    );
  }
);

export default MainCard;
