import React, { useState } from 'react';
import { Form, Input, Button, Card, message, Modal, Row, Col } from 'antd';
import { UserOutlined, LockOutlined, MobileOutlined, SafetyCertificateOutlined } from '@ant-design/icons';
import { useAuthStore } from '@/stores/useAuthStore';
import { history } from 'umi';
import { login as loginApi, resetPassword } from '@/services/auth';
import styles from './index.less';

const Login: React.FC = () => {
    const [loading, setLoading] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const login = useAuthStore((state) => state.login);

    const onFinish = async (values: any) => {
        setLoading(true);
        try {
            // API call
            console.log('Login values:', values);
            const res = await loginApi(values);

            // Assuming response structure: { code: 200, data: { token, refreshToken, userInfo } }
            // Adjust based on actual API response
            const { token, refreshToken, userInfo } = res.data;

            login(token, refreshToken, userInfo);
            message.success('登录成功');
            history.push('/');
        } catch (error) {
            // Error is handled by request.ts globally
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleForgotPassword = () => {
        setIsModalOpen(true);
    };

    const handleModalOk = () => {
        setIsModalOpen(false);
    };

    const handleModalCancel = () => {
        setIsModalOpen(false);
    };

    return (
        <div className={styles.container}>
            <Card title="系统登录" className={styles.loginCard}>
                <Form
                    name="login"
                    initialValues={{ remember: true }}
                    onFinish={onFinish}
                    size="large"
                >
                    <Form.Item
                        name="username"
                        rules={[{ required: true, message: '请输入用户名!' }]}
                    >
                        <Input prefix={<UserOutlined />} placeholder="用户名" />
                    </Form.Item>

                    <Form.Item
                        name="password"
                        rules={[{ required: true, message: '请输入密码!' }]}
                    >
                        <Input.Password prefix={<LockOutlined />} placeholder="密码" />
                    </Form.Item>

                    <Form.Item>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <a onClick={handleForgotPassword}>忘记密码？</a>
                        </div>
                    </Form.Item>

                    <Form.Item>
                        <Button type="primary" htmlType="submit" block loading={loading}>
                            登录
                        </Button>
                    </Form.Item>
                </Form>
            </Card>

            <ForgotPasswordModal open={isModalOpen} onCancel={handleModalCancel} />
        </div>
    );
};

// Forgot Password Modal Component
const ForgotPasswordModal: React.FC<{ open: boolean; onCancel: () => void }> = ({ open, onCancel }) => {
    const [form] = Form.useForm();
    const [loading, setLoading] = useState(false);

    const onFinish = async (values: any) => {
        setLoading(true);
        try {
            console.log('Reset password values:', values);
            await resetPassword(values);
            message.success('密码重置成功');
            onCancel();
            form.resetFields();
        } catch (error) {
            // Error handled globally
        } finally {
            setLoading(false);
        }
    };

    return (
        <Modal
            title="重置密码"
            open={open}
            onCancel={onCancel}
            footer={null}
            destroyOnClose
        >
            <Form form={form} onFinish={onFinish} layout="vertical">
                <Form.Item
                    name="phone"
                    label="手机号"
                    rules={[
                        { required: true, message: '请输入手机号' },
                        { pattern: /^1[3-9]\d{9}$/, message: '请输入有效的手机号' }
                    ]}
                >
                    <Input prefix={<MobileOutlined />} placeholder="请输入手机号" />
                </Form.Item>

                <Form.Item label="验证码" required style={{ marginBottom: 0 }}>
                    <Row gutter={8}>
                        <Col span={14}>
                            <Form.Item
                                name="captcha"
                                rules={[{ required: true, message: '请输入验证码' }]}
                            >
                                <Input prefix={<SafetyCertificateOutlined />} placeholder="请输入验证码" />
                            </Form.Item>
                        </Col>
                        <Col span={10}>
                            {/* Mock Image Captcha */}
                            <div style={{
                                height: '32px',
                                background: '#f0f0f0',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                cursor: 'pointer',
                                border: '1px solid #d9d9d9',
                                borderRadius: '6px'
                            }}
                                title="点击刷新"
                            >
                                <span style={{ letterSpacing: '4px', fontWeight: 'bold', color: '#1890ff' }}>ABCD</span>
                            </div>
                        </Col>
                    </Row>
                </Form.Item>

                <Form.Item
                    name="newPassword"
                    label="新密码"
                    rules={[{ required: true, message: '请输入新密码' }]}
                >
                    <Input.Password prefix={<LockOutlined />} placeholder="请输入新密码" />
                </Form.Item>

                <Form.Item>
                    <Button type="primary" htmlType="submit" block loading={loading}>
                        确认重置
                    </Button>
                </Form.Item>
            </Form>
        </Modal>
    );
}

export default Login;
