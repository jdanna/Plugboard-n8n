import type {
	IAuthenticateGeneric,
	Icon,
	ICredentialTestRequest,
	ICredentialType,
	INodeProperties,
} from 'n8n-workflow';

export class PlugboardApi implements ICredentialType {
	name = 'plugboardApi';

	displayName = 'Plugboard API';

	icon: Icon = {
		light: 'file:../nodes/Plugboard/plugboard.svg',
		dark: 'file:../nodes/Plugboard/plugboard.dark.svg',
	};

	documentationUrl = 'https://github.com/jdanna/Plugboard-n8n#credential';

	properties: INodeProperties[] = [
		{
			displayName: 'Plugboard URL',
			name: 'url',
			type: 'string',
			default: '',
			required: true,
			placeholder: 'e.g. https://acme.plugboard.cc',
			description: 'The address you open Plugboard at: your team’s address on plugboard.cc',
		},
		{
			displayName: 'API Key',
			name: 'apiKey',
			type: 'string',
			typeOptions: { password: true },
			default: '',
			required: true,
			placeholder: 'e.g. tsk_…',
			description:
				'Create one in Plugboard under Settings → API keys. The node acts as you, with your access; a read-only key can only read, and a key limited to one workspace only sees that workspace.',
		},
	];

	authenticate: IAuthenticateGeneric = {
		type: 'generic',
		properties: {
			headers: {
				Authorization: '=Bearer {{$credentials.apiKey}}',
			},
		},
	};

	test: ICredentialTestRequest = {
		request: {
			baseURL: '={{$credentials.url.replace(/\\/+$/, "")}}/api/v1',
			url: '/me',
		},
	};
}
