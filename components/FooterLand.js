import PortfolioImage from './PortfolioImage'
import { imageBackground } from '../lib/portfolio-images.mjs'
import { Box, useDisclosure, Text, VStack, Button } from "@chakra-ui/react";
import { useRef, useState } from "react";
import StandardModal from './ui/Modal';
import useNearViewport from '../hooks/useNearViewport';

const FooterLand = () => {
  const { isOpen, onOpen, onClose } = useDisclosure();
  const [isHovered, setIsHovered] = useState(false);
  const footerRef = useRef(null);
  const near = useNearViewport(footerRef, '280px');

  const handleVideoClick = (e) => {
    e.preventDefault();
    window.open('https://www.youtube.com/watch?v=BAjxoooKDu4', '_blank', 'noopener,noreferrer');
  };

  return (
    <Box
      as="footer"
      ref={footerRef}
      width="100%"
      height="150px"
      zIndex={10}
      position="relative"
      overflow="hidden"
    >
      <Box
        position="absolute"
        width="100%"
        height="150px"
        bottom="0"
        left="0"
        overflow="hidden"
      >
        {/* Parallax cloud, render first for lowest stacking */}
        <Box
          position="absolute"
          right="-220px"
          bottom="70px"
          width="220px"
          height="90px"
          backgroundSize="contain"
          backgroundRepeat="no-repeat"
          backgroundPosition="center"
          zIndex={1}
          opacity={0.8}
          sx={{
            ...imageBackground('/cloud1.png'),
            animation: 'cloudParallax 45s linear infinite',
            animationPlayState: near ? 'running' : 'paused',
            '@keyframes cloudParallax': {
              '0%': { transform: 'translateX(0)' },
              '100%': { transform: 'translateX(calc(-100vw - 440px))' }
            }
          }}
        />
        {/* Second, faster cloud */}
        <Box
          position="absolute"
          right="-200px"
          bottom="85px"
          width="200px"
          height="90px"
          backgroundSize="contain"
          backgroundRepeat="no-repeat"
          backgroundPosition="center"
          zIndex={1}
          opacity={1}
          sx={{
            ...imageBackground('/cloud2.png'),
            animation: 'cloud2Parallax 25s linear infinite',
            animationPlayState: near ? 'running' : 'paused',
            '@keyframes cloud2Parallax': {
              '0%': { transform: 'translateX(0)' },
              '100%': { transform: 'translateX(calc(-100vw - 400px))' }
            }
          }}
        />
        <Box
          position="absolute"
          width="8000px"
          height="150px"
          bottom="0"
          left="0"
          display="flex"
          zIndex={5}
          sx={{
            animation: 'scrollLand 20s linear infinite',
            animationPlayState: near ? 'running' : 'paused',
            '@keyframes scrollLand': {
              '0%': {
                transform: 'translateX(0)'
              },
              '100%': {
                transform: 'translateX(-4000px)'
              }
            }
          }}
        >
          <Box
            width="4000px"
            height="150px"
            sx={imageBackground('/Footer_NG.png')}
            backgroundSize="4000px 150px"
            backgroundPosition="bottom"
            backgroundRepeat="no-repeat"
            flexShrink={0}
          />
          <Box
            width="4000px"
            height="150px"
            sx={imageBackground('/Footer_NG.png')}
            backgroundSize="4000px 150px"
            backgroundPosition="bottom"
            backgroundRepeat="no-repeat"
            flexShrink={0}
          />
        </Box>
      </Box>
      <Box
        position="absolute"
        left="80px"
        bottom="8"
        width="50px"
        height="50px"
        backgroundImage="url('/ryu.gif')"
        backgroundSize="contain"
        backgroundRepeat="no-repeat"
        backgroundPosition="center"
        zIndex={11}
        cursor="pointer"
        onClick={onOpen}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        transition="transform 0.2s ease-in-out"
        transform={isHovered ? 'scale(1.1)' : 'scale(1)'}
      />

      <StandardModal isOpen={isOpen} onClose={onClose} title="Ninja Gaiden Inspiration" size="2xl" maxW="700px" w="100vw">
        <VStack spacing={6} align="stretch">
          <VStack spacing={6} align="stretch">
            <Box>
              <Text color="gray.800" fontSize="lg" fontWeight="bold" mb={4}>Character Animation Process</Text>
              <Box display="grid" gridTemplateColumns="repeat(2, 1fr)" gap={6}>
                <Box>
                  <Text color="gray.700" fontSize="sm" mb={2} fontWeight="medium">1. Initial Frame Setup</Text>
                  <Box
                    as={PortfolioImage}
                    src="/mukil/NG0.jpeg"
                    alt="Aseprite Frame Background Frame Setup"
                    width="100%"
                    height="200px"
                    objectFit="cover"
                    borderRadius="md"
                    border="1px solid rgba(0,0,0,0.12)"
                    boxShadow="0 4px 12px rgba(0,0,0,0.08)"
                  />
                </Box>
                <Box>
                  <Text color="gray.700" fontSize="sm" mb={2} fontWeight="medium">2. Aseprite Ryu Running in 12 FPS</Text>
                  <Text color="gray.600" fontSize="xs" mb={2}>Enhanced version of the original which is 3 Frames with static clothing and low physics</Text>
                  <Box
                    as={PortfolioImage}
                    src="/mukil/NG1.jpeg"
                    alt="Aseprite Ryu Running in 12 FPS enhanced version"
                    width="100%"
                    height="200px"
                    objectFit="cover"
                    borderRadius="md"
                    border="1px solid rgba(0,0,0,0.12)"
                    boxShadow="0 4px 12px rgba(0,0,0,0.08)"
                  />
                </Box>
              </Box>
            </Box>

            <Box>
              <Text color="gray.800" fontSize="lg" fontWeight="bold" mb={4}>Background & Implementation</Text>
              <Box display="grid" gridTemplateColumns="repeat(2, 1fr)" gap={6}>
                <Box>
                  <Text color="gray.700" fontSize="sm" mb={2} fontWeight="medium">3. Footer City Pixel Art</Text>
                  <Box
                    as={PortfolioImage}
                    src="/mukil/NG2.jpeg"
                    alt="Footer City Pixel Art"
                    width="100%"
                    height="200px"
                    objectFit="cover"
                    borderRadius="md"
                    border="1px solid rgba(0,0,0,0.12)"
                    boxShadow="0 4px 12px rgba(0,0,0,0.08)"
                  />
                </Box>
                <Box>
                  <Text color="gray.700" fontSize="sm" mb={2} fontWeight="medium">4. Animation Implementation</Text>
                  <Text color="gray.600" fontSize="xs" mb={2}>Code for the animation, here I use single image for the animation in the loop</Text>
                  <Box
                    as={PortfolioImage}
                    src="/mukil/NG3.jpeg"
                    alt="Code for the animation implementation"
                    width="100%"
                    height="200px"
                    objectFit="cover"
                    borderRadius="md"
                    border="1px solid rgba(0,0,0,0.12)"
                    boxShadow="0 4px 12px rgba(0,0,0,0.08)"
                  />
                </Box>
              </Box>
            </Box>
          </VStack>
          <Button
            onClick={handleVideoClick}
            bg="rgba(0, 0, 0, 0.05)"
            color="#2b6cb0"
            _hover={{
              bg: 'rgba(0, 0, 0, 0.1)',
              transform: 'scale(1.02)',
            }}
            _active={{
              bg: 'rgba(0, 0, 0, 0.15)',
            }}
            transition="all 0.2s ease-in-out"
            size="lg"
            width="100%"
            borderRadius="md"
            fontWeight="semibold"
            border="1px solid rgba(0, 0, 0, 0.15)"
          >
            Listen to &quot;Unbreakable Determination&quot; Theme
          </Button>
        </VStack>
      </StandardModal>
    </Box>
  );
};

export default FooterLand;
