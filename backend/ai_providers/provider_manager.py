"""
AI Provider Manager
Manages multiple AI providers with dynamic switching
"""

from typing import Dict, Optional
from utils.logger import get_logger

logger = get_logger(__name__)


class AIProviderManager:
    """Manage multiple AI providers."""
    
    def __init__(self, config: Dict):
        """Initialize AI provider manager."""
        self.config = config
        self.providers = {}
        self.active_provider = None
        
        # Initialize available providers
        self._initialize_providers()
    
    def _initialize_providers(self):
        """Initialize all configured AI providers."""
        ai_config = self.config.get('ai_providers', {})
        
        # OpenAI
        cfg_oa = ai_config.get('openai', {})
        if cfg_oa.get('enabled', False):
            try:
                from ai_providers.openai_provider import OpenAIProvider
                if OpenAIProvider.validate_key(cfg_oa.get('api_key')):
                    self.providers['openai'] = OpenAIProvider(cfg_oa)
                    logger.info("OpenAI provider initialized")
                else:
                    logger.warning("OpenAI key failed structural validation")
            except Exception as e:
                logger.warning(f"Failed to initialize OpenAI provider: {e}")
        
        # Claude
        cfg_cl = ai_config.get('claude', {})
        if cfg_cl.get('enabled', False):
            try:
                from ai_providers.claude_provider import ClaudeProvider
                if ClaudeProvider.validate_key(cfg_cl.get('api_key')):
                    self.providers['claude'] = ClaudeProvider(cfg_cl)
                    logger.info("Claude provider initialized")
                else:
                    logger.warning("Claude key failed structural validation")
            except Exception as e:
                logger.warning(f"Failed to initialize Claude provider: {e}")
        
        # Grok
        cfg_gr = ai_config.get('grok', {})
        if cfg_gr.get('enabled', False):
            try:
                from ai_providers.grok_provider import GrokProvider
                if GrokProvider.validate_key(cfg_gr.get('api_key')):
                    self.providers['grok'] = GrokProvider(cfg_gr)
                    logger.info("Grok provider initialized")
                else:
                    logger.warning("Grok key failed structural validation")
            except Exception as e:
                logger.warning(f"Failed to initialize Grok provider: {e}")
        
        # OLLAMA (Local, no key needed)
        cfg_ol = ai_config.get('ollama', {})
        if cfg_ol.get('enabled', False):
            try:
                from ai_providers.ollama_provider import OllamaProvider
                self.providers['ollama'] = OllamaProvider(cfg_ol)
                logger.info("OLLAMA provider initialized")
            except Exception as e:
                logger.warning(f"Failed to initialize OLLAMA provider: {e}")

        # Mistral
        cfg_mi = ai_config.get('mistral', {})
        if cfg_mi.get('enabled', False):
            try:
                from ai_providers.mistral_provider import MistralProvider
                # Mistral validation check could be added here if needed
                self.providers['mistral'] = MistralProvider(cfg_mi)
                logger.info("Mistral provider initialized")
            except Exception as e:
                logger.warning(f"Failed to initialize Mistral provider: {e}")

    
    def set_provider(self, provider_name: str) -> bool:
        """
        Set active AI provider.
        
        Args:
            provider_name: Name of provider to activate
            
        Returns:
            True if successful, False otherwise
        """
        if provider_name not in self.providers:
            logger.error(f"Provider {provider_name} not available")
            return False
        
        self.active_provider = self.providers[provider_name]
        logger.info(f"Active AI provider set to: {provider_name}")
        return True
    
    def generate(self, prompt: str, **kwargs) -> str:
        """
        Generate response from active AI provider.
        
        Args:
            prompt: Input prompt
            **kwargs: Additional provider-specific arguments
            
        Returns:
            Generated response
        """
        if not self.active_provider:
            logger.error("No active AI provider")
            return ""
        
        try:
            return self.active_provider.generate(prompt, **kwargs)
        except Exception as e:
            logger.error(f"Error generating response: {e}")
            return ""
    
    def get_available_providers(self) -> list:
        """Get list of available providers."""
        return list(self.providers.keys())
