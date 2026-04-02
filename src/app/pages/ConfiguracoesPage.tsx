import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Switch } from "../components/ui/switch";
import { Avatar, AvatarFallback, AvatarImage } from "../components/ui/avatar";
import { Badge } from "../components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../components/ui/select";
import { 
  Github, 
  User, 
  Settings as SettingsIcon, 
  GitBranch, 
  Bell, 
  Shield,
  CheckCircle2,
  Moon,
  Sun
} from "lucide-react";
import { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { getRepositories, type GithubRepository } from "../../services/github.service";
import { useNavigate } from "react-router";

export function ConfiguracoesPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [repositories, setRepositories] = useState<GithubRepository[]>([]);

  const handleLogout = () => {
    logout();
    navigate("/", { replace: true });
  };

  useEffect(() => {
    getRepositories()
      .then((data) => setRepositories(data.slice(0, 8)))
      .catch(() => setRepositories([]));
  }, []);

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold mb-2">Configurações</h1>
        <p className="text-slate-400">Gerencie suas preferências e integrações</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Settings */}
        <div className="lg:col-span-2 space-y-6">
          {/* Profile */}
          <Card className="bg-slate-900 border-slate-800">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="w-5 h-5" />
                Perfil
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-4">
                <Avatar className="w-20 h-20">
                  <AvatarImage src={user?.avatar || undefined} />
                  <AvatarFallback>{(user?.name || user?.login || "US").slice(0, 2).toUpperCase()}</AvatarFallback>
                </Avatar>
                <div>
                  <h3 className="font-semibold text-lg">{user?.name || user?.login || "Usuário"}</h3>
                  <p className="text-sm text-slate-400">Desenvolvedor Full Stack</p>
                  <Button variant="outline" size="sm" className="mt-2 border-slate-700">
                    Alterar Foto
                  </Button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4">
                <div>
                  <Label htmlFor="name">Nome Completo</Label>
                  <Input 
                    id="name" 
                    defaultValue={user?.name || ""}
                    className="mt-2 bg-slate-800 border-slate-700"
                  />
                </div>
                <div>
                  <Label htmlFor="email">E-mail</Label>
                  <Input 
                    id="email" 
                    defaultValue={user?.email || ""}
                    className="mt-2 bg-slate-800 border-slate-700"
                  />
                </div>
                <div>
                  <Label htmlFor="role">Cargo</Label>
                  <Input 
                    id="role" 
                    defaultValue="Desenvolvedor Full Stack" 
                    className="mt-2 bg-slate-800 border-slate-700"
                  />
                </div>
                <div>
                  <Label htmlFor="department">Departamento</Label>
                  <Input 
                    id="department" 
                    defaultValue="Engenharia de Software" 
                    className="mt-2 bg-slate-800 border-slate-700"
                  />
                </div>
              </div>

              <Button className="bg-teal-500 hover:bg-teal-600">
                Salvar Alterações
              </Button>
            </CardContent>
          </Card>

          {/* GitHub Integration */}
          <Card className="bg-slate-900 border-slate-800">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Github className="w-5 h-5" />
                Conta Conectada ao GitHub
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-slate-700 rounded-full flex items-center justify-center">
                      <Github className="w-6 h-6" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="font-semibold">{user?.login || "-"}</h4>
                        <Badge variant="outline" className="bg-green-500/10 text-green-400 border-green-500/20">
                          <CheckCircle2 className="w-3 h-3 mr-1" />
                          Conectado
                        </Badge>
                      </div>
                      <p className="text-sm text-slate-400">Última sincronização: há 2 horas</p>
                      {user?.profileUrl ? (
                        <a href={user.profileUrl} target="_blank" rel="noreferrer" className="text-xs text-teal-400 hover:text-teal-300">
                          Abrir perfil no GitHub
                        </a>
                      ) : null}
                    </div>
                  </div>
                  <Button variant="outline" className="border-slate-700 text-red-400 hover:text-red-300 hover:bg-red-500/10" onClick={handleLogout}>
                    Desconectar GitHub
                  </Button>
                </div>
              </div>

              <div className="mt-4 pt-4 border-t border-slate-800">
                <Button variant="outline" className="w-full border-slate-700">
                  Sincronizar Dados Agora
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Repositories */}
          <Card className="bg-slate-900 border-slate-800">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <GitBranch className="w-5 h-5" />
                Repositórios Monitorados
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {repositories.map((repo) => (
                <div 
                  key={repo.id}
                  className="flex items-center justify-between p-3 bg-slate-800/50 border border-slate-700 rounded-lg"
                >
                  <div className="flex items-center gap-3">
                    <GitBranch className="w-4 h-4 text-slate-400" />
                    <div>
                      <p className="font-medium text-sm">{repo.fullName}</p>
                      <p className="text-xs text-slate-500">{repo.visibility} • {repo.language || "sem linguagem"}</p>
                    </div>
                  </div>
                  <Switch defaultChecked />
                </div>
              ))}

              {!repositories.length ? (
                <p className="text-sm text-slate-500">Nenhum repositório encontrado.</p>
              ) : null}
              
              <Button variant="outline" className="w-full mt-4 border-slate-700">
                Adicionar Repositório
              </Button>
            </CardContent>
          </Card>

          {/* Report Preferences */}
          <Card className="bg-slate-900 border-slate-800">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Bell className="w-5 h-5" />
                Preferências de Relatório
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="frequency">Frequência de Relatórios</Label>
                <Select defaultValue="weekly">
                  <SelectTrigger className="mt-2 bg-slate-800 border-slate-700">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="daily">Diário</SelectItem>
                    <SelectItem value="weekly">Semanal</SelectItem>
                    <SelectItem value="monthly">Mensal</SelectItem>
                    <SelectItem value="manual">Manual</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-3 pt-2">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">Notificações por E-mail</p>
                    <p className="text-sm text-slate-400">Receber relatórios por e-mail</p>
                  </div>
                  <Switch defaultChecked />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">Incluir Métricas Detalhadas</p>
                    <p className="text-sm text-slate-400">Adicionar análise técnica completa</p>
                  </div>
                  <Switch defaultChecked />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">Gerar Resumo Executivo</p>
                    <p className="text-sm text-slate-400">Linguagem otimizada para gestores</p>
                  </div>
                  <Switch defaultChecked />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Theme */}
          <Card className="bg-slate-900 border-slate-800">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Moon className="w-5 h-5" />
                Tema
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between p-3 bg-slate-800 border-2 border-teal-500/20 rounded-lg">
                <div className="flex items-center gap-3">
                  <Moon className="w-4 h-4 text-teal-400" />
                  <span className="font-medium">Modo Escuro</span>
                </div>
                <CheckCircle2 className="w-5 h-5 text-teal-400" />
              </div>

              <div className="flex items-center justify-between p-3 bg-slate-800/50 border border-slate-700 rounded-lg opacity-50">
                <div className="flex items-center gap-3">
                  <Sun className="w-4 h-4" />
                  <span className="font-medium">Modo Claro</span>
                </div>
              </div>

              <p className="text-xs text-slate-500 pt-2">
                Modo claro será disponibilizado em breve
              </p>
            </CardContent>
          </Card>

          {/* Security */}
          <Card className="bg-slate-900 border-slate-800">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="w-5 h-5" />
                Segurança
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">Autenticação de Dois Fatores</p>
                    <p className="text-sm text-slate-400">Via GitHub</p>
                  </div>
                  <Badge variant="outline" className="bg-green-500/10 text-green-400 border-green-500/20">
                    Ativo
                  </Badge>
                </div>

                <div className="pt-3 border-t border-slate-800">
                  <Button variant="outline" className="w-full border-slate-700 text-sm">
                    Gerenciar Sessões
                  </Button>
                </div>

                <Button variant="outline" className="w-full border-slate-700 text-sm">
                  Histórico de Atividades
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Stats */}
          <Card className="bg-gradient-to-br from-teal-500/10 to-blue-500/10 border-teal-500/20">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <SettingsIcon className="w-5 h-5" />
                Estatísticas
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-400">Membro desde</span>
                <span className="font-medium">Jan 2024</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-400">Dias ativos</span>
                <span className="font-medium">456</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-400">Relatórios gerados</span>
                <span className="font-medium">24</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-400">Score médio</span>
                <span className="font-medium text-teal-400">92</span>
              </div>
            </CardContent>
          </Card>

          {/* Danger Zone */}
          <Card className="bg-slate-900 border-red-500/20">
            <CardHeader>
              <CardTitle className="text-red-400">Zona de Perigo</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button 
                variant="outline" 
                className="w-full border-red-500/30 text-red-400 hover:bg-red-500/10"
              >
                Limpar Todos os Dados
              </Button>
              <Button 
                variant="outline" 
                className="w-full border-red-500/30 text-red-400 hover:bg-red-500/10"
              >
                Desativar Conta
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
