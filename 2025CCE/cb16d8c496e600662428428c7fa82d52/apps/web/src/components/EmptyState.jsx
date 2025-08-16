import React from 'react';
import { Box, Typography, Button } from '@mui/material';
import { FaUpload, FaVideo, FaPlus } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';

export default function EmptyState({ 
  title = "첫 번째 영상의 주인공이 되어보세요!", 
  subtitle="아직 등록된 영상이 없습니다.\n 지금 바로 멋진 영상을 업로드해서 다른 사람들과 공유해보세요!",
  showUploadButton = true,
  icon = <FaVideo size={80} />
}) {
  const navigate = useNavigate();

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        height: '100vh',
        width: '100%',
        textAlign: 'center',
        padding: 4,
        background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)'
      }}
    >
      <Box
        sx={{
          color: '#6B7280',
          marginBottom: 3,
          opacity: 0.6
        }}
      >
        {icon}
      </Box>
      
      <Typography 
        variant="h4" 
        sx={{ 
          fontWeight: 'bold',
          color: '#374151',
          marginBottom: 2,
          fontSize: { xs: '1.5rem', md: '2rem' }
        }}
      >
        {title}
      </Typography>
      
      <Box 
        sx={{ 
          color: '#6B7280',
          marginBottom: 4,
          maxWidth: 500,
          lineHeight: 1.8,
          fontSize: '1rem'
        }}
      >
        {subtitle.split('\\n').map((line, index) => (
          <Typography key={index} variant="body1" component="div">
            {line}
          </Typography>
        ))}
      </Box>

      {showUploadButton && (
        <Button
          variant="contained"
          size="large"
          startIcon={<FaUpload />}
          onClick={() => navigate('/upload')}
          sx={{
            backgroundColor: '#1F2937',
            color: 'white',
            borderRadius: 3,
            padding: '12px 32px',
            fontSize: '1.1rem',
            fontWeight: 'bold',
            textTransform: 'none',
            boxShadow: '0 4px 14px 0 rgba(0,0,0,0.2)',
            '&:hover': {
              backgroundColor: '#111827',
              boxShadow: '0 6px 20px 0 rgba(0,0,0,0.3)',
              transform: 'translateY(-2px)'
            },
            transition: 'all 0.3s ease'
          }}
        >
          영상 업로드하기
        </Button>
      )}
    </Box>
  );
}