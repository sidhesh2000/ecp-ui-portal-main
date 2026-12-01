import React, { useState, useEffect, useCallback } from 'react';
import {
  Box,
  Card,
  CardContent,
  CardMedia,
  Typography,
  IconButton,
  useTheme,
  useMediaQuery,
  Fade,
  Skeleton
} from '@mui/material';
import {
  ChevronLeft,
  ChevronRight,
  FiberManualRecord
} from '@mui/icons-material';
import OSImage from '../../../../public/images/os.svg'
import ECPIcon from '../../icons/ecp-icon';
import ECPMuiIcon from '../../icons/ecp-mui-icon';
import { ECPBox } from '../../layout';

export interface CarouselItem {
  id: string;
  title: string;
  subtitle?: string;
  imageUrl?: any;
  icon?: string;
  count?: any
  disabled?: boolean;
  className?: string;
  isShowBoxBorder?: boolean
}

export interface ECPCarouselProps {
  items: CarouselItem[];
  autoPlay?: boolean;
  autoPlayInterval?: number;
  showArrows?: boolean;
  showDots?: boolean;
  infinite?: boolean;
  itemsPerView?: number;
  itemsPerViewTablet?: number;
  itemsPerViewMobile?: number;
  gap?: number;
  height?: number | string;
  className?: string;
  onItemClick?: (item: CarouselItem, index: number) => void;
  onLeftNevigation?: () => void;
  onRightNevigation?: () => void;
  loading?: boolean;
  fadeTransition?: boolean;
  arrowsOutside?: boolean; // New prop to control arrow positioning
}

const ECPCarousel: React.FC<ECPCarouselProps> = ({
  items,
  autoPlay = false,
  autoPlayInterval = 3000,
  showArrows = true,
  showDots = true,
  infinite = true,
  itemsPerView = 4,
  itemsPerViewTablet = 2,
  itemsPerViewMobile = 1,
  gap = 16,
  height = 300,
  className = '',
  onItemClick,
  onLeftNevigation,
  onRightNevigation,
  loading = false,
  fadeTransition = false,
  arrowsOutside = true
}) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md' as import('@mui/material').Breakpoint));
  const isTablet = useMediaQuery(theme.breakpoints.down('lg' as import('@mui/material').Breakpoint));

  // Determine items per view based on screen size
  const currentItemsPerView = isMobile
    ? itemsPerViewMobile
    : isTablet
      ? itemsPerViewTablet
      : itemsPerView;

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);

  // Calculate maximum index
  const maxIndex = infinite
    ? items.length
    : Math.max(0, items.length - currentItemsPerView);

  // Auto-play functionality
  useEffect(() => {
    if (!autoPlay || items.length <= currentItemsPerView) return;

    const interval = setInterval(() => {
      handleNext();
    }, autoPlayInterval);

    return () => clearInterval(interval);
  }, [autoPlay, autoPlayInterval, currentIndex, items.length, currentItemsPerView]);

  // Navigation handlers
  const handleNext = useCallback(() => {
    onRightNevigation!();
    if (isTransitioning) return;

    setIsTransitioning(true);
    setTimeout(() => setIsTransitioning(false), 300);

    if (infinite) {
      setCurrentIndex(prevIndex => (prevIndex + 1) % items.length);
    } else {
      setCurrentIndex(prevIndex => Math.min(prevIndex + 1, maxIndex));
    }
  }, [infinite, items.length, maxIndex, isTransitioning]);

  const handlePrev = useCallback(() => {
    onLeftNevigation!();
    if (isTransitioning) return;

    setIsTransitioning(true);
    setTimeout(() => setIsTransitioning(false), 300);

    if (infinite) {
      setCurrentIndex(prevIndex => (prevIndex - 1 + items.length) % items.length);
    } else {
      setCurrentIndex(prevIndex => Math.max(prevIndex - 1, 0));
    }
  }, [infinite, items.length, isTransitioning]);

  const handleDotClick = (index: number) => {
    if (isTransitioning) return;

    setIsTransitioning(true);
    setTimeout(() => setIsTransitioning(false), 300);
    setCurrentIndex(index);
  };



  // Get visible items
  const getVisibleItems = () => {
    const visibleItems = [];
    for (let i = 0; i < currentItemsPerView; i++) {
      const itemIndex = (currentIndex + i) % items.length;
      visibleItems.push(items[itemIndex]);
    }
    return visibleItems;
  };

  // Render loading skeleton
  const renderSkeleton = () => (
    <Box className="ecp-carousel-items">
      {Array.from({ length: currentItemsPerView }).map((_, index) => (
        <Card key={index} className="ecp-carousel-item1 skeleton">
          <Skeleton className='ecp-carousel-item-skeleton' variant="rectangular" height={200} />
          <CardContent className='ecp-carousel-item-skeleton-content' >
            <Skeleton className='ecp-carousel-item-skeleton-card' variant="text" width="80%" />
            <Skeleton className='ecp-carousel-item-skeleton-card' variant="text" width="60%" />
          </CardContent>
        </Card>
      ))}
    </Box>
  );

  // Render carousel item
  const renderCarouselItem = (item: CarouselItem, index: number, className: string | undefined) => (
    <Card
      key={`${item.id}-${index}`}
      className={`ecp-carousel-item ${item.disabled ? 'disabled' : ''} ${className}`}
      //onClick={() => handleItemClick(item, index)}
      sx={{
        height: '100% !important',
        width: ' 89.95%',
        cursor: item.disabled ? 'default' : 'pointer',
        opacity: item.disabled ? 0.6 : 1,
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexDirection: 'column',
        padding: '0.5rem 0',
        border: (item?.isShowBoxBorder === undefined || item.isShowBoxBorder)? '1px solid #003560': 'none',
        transition: 'all 0.3s ease-in-out',
        '&:hover': item.disabled ? {} : {
          transform: 'translateY(-4px)',
          boxShadow: theme.shadows[8],
          border: '1px solid #0081A7',
        }
      }}
    >

      <CardContent sx={{
        height: typeof height === 'number' ? height - 200 : 'auto', display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        flexDirection: 'column',
        gap: '0.7rem'
      }}>
        {
          item?.imageUrl && (
            <CardMedia
              component="img"
              image={OSImage || item?.imageUrl}
              alt={item?.title}
              sx={{
                objectFit: 'cover',
                height: '50%',
                width: '50%',
              }}
            />
          )
        }
        {
          item?.count &&
          <Typography sx={{
            fontSize: '3rem', height: '40.6%',
            width: '63.45%', margin: 0, display: 'flex', alignItems: 'center', justifyContent: 'center'
          }} variant="h6" component="div" gutterBottom>
            {item?.count}
          </Typography>
        }
        {
          item?.icon &&
          <ECPBox>
            <ECPMuiIcon iconName={item?.icon} sx={{fontSize: "50px"}}/>
          </ECPBox>
        }
        <Typography sx={{ fontSize: '13px', margin: 0, textAlign: 'center' }} variant="h6" component="div" gutterBottom>
          {item?.title}<br></br>{item?.subtitle}
        </Typography>
      </CardContent >
    </Card >
  );

  if (loading) {
    return (
      <Box className={`ecp-carousel ${className}`}>
        {renderSkeleton()}
      </Box>
    );
  }

  if (items?.length === 0) {
    return (
      <Box className={`ecp-carousel ${className}`} textAlign="center" py={4}
        sx={{
          textAlign: 'center',
          width: '100%',
          alignItems: 'center',
          display: 'flex',
          justifyContent: 'center'
        }}>
        <Typography variant="h6" color="text.secondary" sx={{ alignItems: 'center' }}>
          No items to display
        </Typography>
      </Box>
    );
  }

  const visibleItems = getVisibleItems();
  const showNavigation = items.length > currentItemsPerView;

  return (
    <Box sx={{ width: 'auto !important', height: '90%', paddingX: showArrows && showNavigation ? '60px' : '0' }} className={`ecp-carousel ${arrowsOutside ? 'arrows-outside' : 'arrows-inside'} ${className}`}>
      <Box sx={{ height: '100%' }} className="ecp-carousel-container1" position="relative">
        {/* Navigation Arrows */}
        {showArrows && showNavigation && (
          <div>
            <IconButton
              className="ecp-carousel-arrow ecp-carousel-arrow-prev"
              onClick={handlePrev}
              disabled={!infinite && currentIndex === 0}
              sx={{
                position: 'absolute',
                left: '-4%',
                top: '50%',
                transform: 'translateY(-50%)',
                zIndex: 2,
                backgroundColor: '#003560',
                borderRadius: '4px',
                boxShadow: theme.shadows[2],
                color: 'white',
                height: '24px;',
                width: '2.5%',
                '&:hover': {
                  backgroundColor: '#002744',
                  boxShadow: theme.shadows[4]
                },
                '&:disabled': {
                  backgroundColor: 'action.disabled',
                  color: 'action.disabled'
                }
              }}
            >
              <ChevronLeft />
            </IconButton>
            <IconButton
              className="ecp-carousel-arrow ecp-carousel-arrow-next"
              onClick={handleNext}
              disabled={!infinite && currentIndex >= maxIndex}
              sx={{
                position: 'absolute',
                right: '-1.8%',
                top: '50%',
                transform: 'translateY(-50%)',
                zIndex: 2,
                backgroundColor: '#003560',
                borderRadius: '4px',
                boxShadow: theme.shadows[2],
                color: 'white',
                height: '24px;',
                width: '2.5%',
                '&:hover': {
                  backgroundColor: '#002744',
                  boxShadow: theme.shadows[4]
                },
                '&:disabled': {
                  backgroundColor: 'action.disabled',
                  color: 'action.disabled'
                }
              }}
            >
              <ChevronRight />
            </IconButton>
          </div>
        )}

        {/* Carousel Items */}
        <Box
          className="ecp-carousel-items"
          sx={{
            display: 'flex',
            gap: `${gap}px`,
            transition: fadeTransition ? 'opacity 0.3s ease-in-out' : 'transform 0.3s ease-in-out',
            opacity: isTransitioning && fadeTransition ? 0.7 : 1,
            height: '87.65%',
          }}
        >
          {visibleItems.map((item, index) =>
            fadeTransition ? (
              <Fade in={!isTransitioning} key={`${item.id}-${currentIndex}-${index}`} timeout={300}>
                <Box sx={{
                  height: '100%',
                }}
                  className="ecp-carousel-item" flex={`0 0 calc((100% - ${(currentItemsPerView - 1) * gap}px) / ${currentItemsPerView})`}>
                  {renderCarouselItem(item, currentIndex + index, item.className)}
                </Box>
              </Fade>
            ) : (
              <Box
                sx={{
                  height: '100%',
                }}
                key={`${item.id}-${currentIndex}-${index}`}
                flex={`0 0 calc((100% - ${(currentItemsPerView - 1) * gap}px) / ${currentItemsPerView})`}
              >
                {renderCarouselItem(item, currentIndex + index, item.className)}
              </Box>
            )
          )}
        </Box>
      </Box>
    </Box >
  );
};

export default ECPCarousel;