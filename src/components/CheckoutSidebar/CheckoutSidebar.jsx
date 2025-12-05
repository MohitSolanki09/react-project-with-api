import React, { useEffect, useCallback } from 'react';
import './CheckoutSidebar.css';

const CheckoutSidebar = ({ isOpen, onClose, iframeKey, iframeUrl }) => {
    // Comprehensive cleanup function
    const cleanupAfterClose = useCallback(() => {
        // Restore body and html styles immediately
        document.body.style.overflow = '';
        document.body.style.pointerEvents = '';
        document.body.style.position = '';
        document.documentElement.style.overflow = '';
        document.documentElement.style.pointerEvents = '';

        // Remove any blocking elements with high z-index
        setTimeout(() => {
            const allElements = Array.from(document.querySelectorAll('*'));
            allElements.forEach(el => {
                try {
                    const zIndex = window.getComputedStyle(el).zIndex;
                    const computedZ = parseInt(zIndex, 10);
                    // Remove elements with very high z-index that might be blocking
                    if (computedZ >= 99999 &&
                        el.id !== 'root' &&
                        !el.classList.contains('header') &&
                        !el.classList.contains('mobile-nav') &&
                        el.tagName !== 'IFRAME' &&
                        el.tagName !== 'SCRIPT' &&
                        el.tagName !== 'STYLE') {
                        // Check if it's a direct child of body
                        if (el.parentNode === document.body || el.parentNode === document.documentElement) {
                            const rootElement = document.getElementById('root');
                            if (!rootElement?.contains(el)) {
                                el.remove();
                            }
                        }
                    }
                } catch (e) {
                    // Ignore
                }
            });

            // Remove any external Xola elements
            const rootElement = document.getElementById('root');
            const externalXola = document.querySelectorAll('body > [id*="xola"]:not(#root), body > [class*="xola"]:not(#root)');
            externalXola.forEach(el => {
                try {
                    if (el && !rootElement?.contains(el) && el.parentNode) {
                        if (el.parentNode.contains(el)) {
                            el.remove();
                        }
                    }
                } catch (e) {
                    // Ignore
                }
            });

            // Restore pointer events on all interactive elements
            const interactiveElements = document.querySelectorAll('a, button, [role="button"], [onclick], [href]');
            interactiveElements.forEach(el => {
                el.style.pointerEvents = 'auto';
                el.style.cursor = '';
            });

            // Force reflow to ensure styles are applied
            void document.body.offsetHeight;
        }, 50);
    }, []);

    useEffect(() => {
        if (isOpen) {
            document.body.style.overflow = 'hidden';
        } else {
            // Comprehensive cleanup when closing
            cleanupAfterClose();
        }

        return () => {
            if (!isOpen) {
                cleanupAfterClose();
            }
        };
    }, [isOpen, cleanupAfterClose]);

    if (!isOpen) return null;

    return (
        <div className="checkout-sidebar">
            <iframe
                key={`checkout-iframe-${iframeKey}`}
                id="xola-multi-item-checkout-app"
                src={iframeUrl}
                frameBorder="0"
                allow="payment"
                allowpaymentrequest="true"
                className="checkout-sidebar-iframe"
                title="Checkout"
            />
        </div>
    );
};

export default CheckoutSidebar;

