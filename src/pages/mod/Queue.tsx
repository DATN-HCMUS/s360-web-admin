import React from 'react';
import MainCard from 'components/cards/MainCard';
import { Stack, Typography, Card, CardContent, Button, Chip, Avatar, Grid } from '@mui/material';
import ThumbUpIcon from '@mui/icons-material/ThumbUp';
import ThumbDownIcon from '@mui/icons-material/ThumbDown';

const mockPosts = [
    { id: 1, user: 'User 1', content: 'This is a sample post content that needs review.', timestamp: '5 mins ago', status: 'Pending' },
    { id: 2, user: 'Spammer', content: 'Buy cheap watches!!!!', timestamp: '10 mins ago', status: 'Pending' },
    { id: 3, user: 'User 2', content: 'Discussion about the new feature.', timestamp: '1 hour ago', status: 'Flagged' },
];

export default function Queue() {
    return (
        <MainCard title="Content Review Queue">
            <Stack spacing={2}>
                {mockPosts.map((post) => (
                    <Card key={post.id} variant="outlined">
                        <CardContent>
                            <Grid container spacing={2} alignItems="center">
                                <Grid item xs={12} sm={8}>
                                    <Stack direction="row" spacing={2} alignItems="center" sx={{ mb: 1 }}>
                                        <Avatar>{post.user.charAt(0)}</Avatar>
                                        <Typography variant="subtitle1">{post.user}</Typography>
                                        <Typography variant="caption" color="textSecondary">{post.timestamp}</Typography>
                                        <Chip label={post.status} size="small" color={post.status === 'Flagged' ? 'error' : 'warning'} />
                                    </Stack>
                                    <Typography variant="body1">{post.content}</Typography>
                                </Grid>
                                <Grid item xs={12} sm={4}>
                                    <Stack direction="row" spacing={1} justifyContent="flex-end">
                                        <Button variant="contained" color="success" startIcon={<ThumbUpIcon />}>Approve</Button>
                                        <Button variant="outlined" color="error" startIcon={<ThumbDownIcon />}>Reject</Button>
                                    </Stack>
                                </Grid>
                            </Grid>
                        </CardContent>
                    </Card>
                ))}
            </Stack>
        </MainCard>
    );
}
